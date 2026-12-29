import express from "express";

import {
  createPayment,
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
  verifyPayment,
  downloadTicket,
} from "./payment.controller.js";

import {
  createPaymentValidation,
} from "./payment.validation.js";

import { verifyPaymentValidation } from "../razorpay/razorpay.validation.js";

const router = express.Router();

router.post(
  "/",
  createPaymentValidation,
  createPayment
);

router.post(
  "/verify",
  verifyPaymentValidation,
  verifyPayment
);

router.get(
  "/",
  getAllPayments
);

router.get(
  "/:id",
  getPaymentById
);

router.get(
  "/:id/ticket",
  downloadTicket
);

router.patch(
  "/:id/status",
  updatePaymentStatus
);

export default router;