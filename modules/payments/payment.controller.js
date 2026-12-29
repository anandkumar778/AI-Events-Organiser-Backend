import {
  createPaymentService,
  getAllPaymentsService,
  getPaymentByIdService,
  updatePaymentStatusService,
} from "./payment.service.js";
import { verifyPaymentService } from "../razorpay/razorpay.service.js";
import { verifyPaymentValidation } from "../razorpay/razorpay.validation.js";

export const createPayment =
  async (req, res) => {
    try {
      const payment =
        await createPaymentService(
          req.body
        );

      res.status(201).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getAllPayments =
  async (req, res) => {
    try {
      const payments =
        await getAllPaymentsService();

      res.status(200).json({
        success: true,
        data: payments,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getPaymentById =
  async (req, res) => {
    try {
      const payment =
        await getPaymentByIdService(
          req.params.id
        );

      res.status(200).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

export const updatePaymentStatus =
  async (req, res) => {
    try {
      const payment =
        await updatePaymentStatusService(
          req.params.id,
          req.body.paymentStatus
        );

      res.status(200).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

// Verify payment endpoint (generic)
export const verifyPayment = async (req, res) => {
  try {
    const result = await verifyPaymentService(req.body);
    const { payment, booking } = result;
    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      paymentId: payment.razorpayPaymentId,
      orderId: payment.razorpayOrderId,
      paymentStatus: payment.paymentStatus,
      bookingId: booking?._id || payment.booking,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Download ticket via payment / booking id
export const downloadTicket = async (req, res) => {
  try {
    const { downloadTicketService } = await import("../bookings/booking.service.js");
    await downloadTicketService(req.params.id, res);
  } catch (error) {
    if (res.headersSent) return;
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};