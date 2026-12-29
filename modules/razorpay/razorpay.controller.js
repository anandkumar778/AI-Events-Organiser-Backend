// modules/razorpay/razorpay.controller.js
import {
  createOrderService,
  verifyPaymentService,
  getPaymentStatusService,
  generatePaymentQRService,   // new service
} from "./razorpay.service.js";

export const createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const userId = req.user?.id;


    const order = await createOrderService(bookingId, userId);

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("razorpay.createOrder error:", error);
    res.status(400).json({
      success: false,
      message: error.message || String(error),
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const result = await verifyPaymentService({
      ...req.body,
      userId: req.user?.id,
    });

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPaymentStatus = async (req, res) => {
  try {
    const status = await getPaymentStatusService(req.params.bookingId);

    res.status(200).json({
      success: true,
      data: status,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// NEW: Generate QR code for UPI payment
export const generateQR = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user?.id;

    const qrData = await generatePaymentQRService(bookingId, userId);

    res.status(200).json({
      success: true,
      data: qrData,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};