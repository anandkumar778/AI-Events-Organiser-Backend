import Payment from "./payment.model.js";

export const createPaymentService = async (payload) => {
  return Payment.create(payload);
};

export const getAllPaymentsService = async () => {
  return Payment.find()
    .populate("user", "name email phone")
    .populate("booking");
};

export const getPaymentByIdService = async (id) => {
  const payment = await Payment.findById(id)
    .populate("user", "name email phone")
    .populate("booking");

  if (!payment) {
    throw new Error("Payment not found");
  }

  const paymentObj = payment.toObject ? payment.toObject({ virtuals: true }) : payment;
  const userObj = paymentObj.user && typeof paymentObj.user === "object" ? paymentObj.user : {};
  const bookingObj = paymentObj.booking && typeof paymentObj.booking === "object" ? paymentObj.booking : {};

  return {
    ...paymentObj,
    id: paymentObj._id?.toString() || paymentObj.id,
    paymentId: paymentObj.razorpayPaymentId || paymentObj._id?.toString(),
    razorpayOrderId: paymentObj.razorpayOrderId || "",
    razorpayPaymentId: paymentObj.razorpayPaymentId || "",
    transactionReference: paymentObj.transactionReference || paymentObj.razorpayPaymentId || paymentObj._id?.toString(),
    transactionId: paymentObj.transactionId || paymentObj.razorpayPaymentId || paymentObj._id?.toString(),
    user: {
      id: userObj._id?.toString() || userObj.id || "",
      name: userObj.name || userObj.fullName || "Valued Customer",
      email: userObj.email || "",
      phone: userObj.phone || "",
    },
    booking: {
      id: bookingObj._id?.toString() || bookingObj.id || "",
      bookingReference: bookingObj._id?.toString() || "",
      createdAt: bookingObj.createdAt || paymentObj.createdAt,
    },
  };
};

export const updatePaymentStatusService = async (id, paymentStatus) => {
  return Payment.findByIdAndUpdate(
    id,
    { paymentStatus },
    { new: true }
  );
};