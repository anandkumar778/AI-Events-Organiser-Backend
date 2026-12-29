// modules/razorpay/razorpay.service.js
import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import QRCode from "qrcode";
import Booking from "../bookings/booking.model.js";

let razorpayInstance = null;

export const getRazorpayInstance = () => {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
};

// ----- CREATE ORDER -----
export const createOrderService = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new Error("Booking not found");
  if (booking.status === "cancelled" || booking.bookingStatus === "cancelled") {
    throw new Error("Cannot pay for cancelled booking");
  }
  if (booking.status !== "confirmed" || booking.bookingStatus !== "confirmed") {
    throw new Error("Booking must be confirmed before payment");
  }
  if (booking.paymentStatus === "success" || booking.paymentStatus === "paid") {
    throw new Error("Booking is already paid");
  }
  if (booking.totalAmount <= 0) {
    throw new Error("No payment is due for this booking");
  }
  const bUserId = booking.userId?.toString() || booking.user?.toString();
  if (bUserId && userId && bUserId !== userId.toString()) {
    throw new Error("Unauthorized");
  }

  const instance = getRazorpayInstance();
  if (!instance) {
    throw new Error("Razorpay credentials are not configured");
  }

  const order = await instance.orders.create({
    amount: Math.round(booking.totalAmount * 100),
    currency: "INR",
    receipt: `receipt_${booking._id}`,
  });

  // Save order ID in booking
  booking.razorpayOrderId = order.id;
  await booking.save();

  return {
    id: order.id,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key_id: env.RAZORPAY_KEY_ID,
    keyId: env.RAZORPAY_KEY_ID,
  };
};

// ----- VERIFY PAYMENT -----
export const verifyPaymentService = async (payload) => {
  const {
    bookingId,
    userId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = payload;

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new Error("Booking not found");
  const bUserId = booking.userId?.toString() || booking.user?.toString();
  if (bUserId && userId && bUserId !== userId.toString()) {
    throw new Error("Unauthorized");
  }
  if (booking.status === "cancelled" || booking.bookingStatus === "cancelled") {
    throw new Error("Cannot pay for cancelled booking");
  }
  if (booking.status !== "confirmed" || booking.bookingStatus !== "confirmed") {
    throw new Error("Booking must be confirmed before payment");
  }
  if (booking.paymentStatus === "success" || booking.paymentStatus === "paid") {
    throw new Error("Booking is already paid");
  }

  const secret = env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new Error("Razorpay credentials are not configured");
  }
  if (!booking.razorpayOrderId || booking.razorpayOrderId !== razorpay_order_id) {
    throw new Error("Payment order does not match this booking");
  }

  if (!/^[a-f\d]{64}$/i.test(razorpay_signature)) {
    throw new Error("Invalid signature: Payment verification failed");
  }
  const generatedSignature = createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest();
  const receivedSignature = Buffer.from(razorpay_signature, "hex");
  if (
    receivedSignature.length !== generatedSignature.length ||
    !timingSafeEqual(generatedSignature, receivedSignature)
  ) {
    throw new Error("Invalid signature: Payment verification failed");
  }

  booking.status = "confirmed";
  booking.bookingStatus = "confirmed";
  booking.paymentStatus = "success";
  booking.razorpayOrderId = razorpay_order_id || booking.razorpayOrderId;
  booking.razorpayPaymentId = razorpay_payment_id;
  await booking.save();

  // Create/Update Payment document
  const Payment = (await import("../payments/payment.model.js")).default;
  let paymentDoc = await Payment.findOne({ booking: booking._id });
  if (!paymentDoc) {
    // Safely resolve user ObjectId whether it's populated or a raw ref
    const userId =
      (booking.user && typeof booking.user === "object" ? booking.user._id : null) ||
      booking.user ||
      booking.userId;
    paymentDoc = new Payment({
      user: userId,
      booking: booking._id,
      amount: booking.totalAmount,
      currency: "INR",
      paymentMethod: "razorpay",
    });
  }
  paymentDoc.paymentStatus = "success";
  paymentDoc.razorpayOrderId = razorpay_order_id || booking.razorpayOrderId || "";
  paymentDoc.razorpayPaymentId = razorpay_payment_id || "";
  paymentDoc.razorpaySignature = razorpay_signature || "";
  await paymentDoc.save();

  const paymentObj = paymentDoc.toObject ? paymentDoc.toObject({ virtuals: true }) : paymentDoc;
  const formattedPayment = {
    ...paymentObj,
    _id: paymentDoc._id,
    id: paymentDoc._id.toString(),
  };

  return {
    success: true,
    bookingId: booking._id,
    booking,
    payment: formattedPayment,
  };
};

// ----- GET PAYMENT STATUS -----
export const getPaymentStatusService = async (bookingId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new Error("Booking not found");
  return {
    bookingId: booking._id,
    status: booking.status || booking.bookingStatus,
    paymentStatus: booking.paymentStatus,
    amount: booking.totalAmount,
    razorpayOrderId: booking.razorpayOrderId,
    razorpayPaymentId: booking.razorpayPaymentId,
  };
};

// ----- GENERATE QR CODE -----
export const generatePaymentQRService = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId).populate("event", "title ticketPrice");
  if (!booking) throw new Error("Booking not found");
  if (booking.status === "cancelled" || booking.bookingStatus === "cancelled") {
    throw new Error("Cannot generate QR for cancelled booking");
  }
  if (booking.status !== "confirmed" || booking.bookingStatus !== "confirmed") {
    throw new Error("Booking must be confirmed before payment");
  }
  if (booking.paymentStatus === "success" || booking.paymentStatus === "paid") {
    throw new Error("Booking is already paid");
  }
  const bUserId = booking.userId?.toString() || booking.user?.toString();
  if (bUserId && userId && bUserId !== userId.toString()) {
    throw new Error("Unauthorized");
  }

  const UPI_ID = env.UPI_ID || "7275567974@axl";
  const MERCHANT_NAME = env.UPI_PAYEE_NAME || env.MERCHANT_NAME || "AI Events Organiser";

  const amount = Math.round(booking.totalAmount * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("No payment is due for this booking");
  }

  const orderRef = booking._id.toString().slice(-6);
  const upiParams = new URLSearchParams({
    pa: UPI_ID,
    pn: MERCHANT_NAME,
    am: amount.toFixed(2),
    cu: "INR",
    tn: `Order${orderRef}`,
  });
  const upiString = `upi://pay?${upiParams.toString()}`;

  const qrDataURL = await QRCode.toDataURL(upiString, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 300,
  });

  return {
    qrDataURL,
    upiString,
    amount,
    bookingId: booking._id,
    eventTitle: booking.event?.title || "",
  };
};