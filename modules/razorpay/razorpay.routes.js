import express from "express";
import { generateQR } from './razorpay.controller.js';
import {
  createOrder,
  verifyPayment,
  getPaymentStatus,
} from "./razorpay.controller.js";
import {
  createOrderValidation,
  verifyPaymentValidation,
} from "./razorpay.validation.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
  "/create-order",
  authMiddleware,
  createOrderValidation,
  createOrder
);

router.post(
  "/verify",
  authMiddleware,
  verifyPaymentValidation,
  verifyPayment
);

router.get(
  "/status/:bookingId",
  authMiddleware,
  getPaymentStatus
);
router.get('/qr/:bookingId', authMiddleware, generateQR);

export default router;
