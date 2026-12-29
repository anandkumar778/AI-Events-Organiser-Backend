import express from "express";

import {
  createBooking,
  getAllBookings,
  getBookingById,
  cancelBooking,
  getMyBookings,
  downloadTicket,
} from "./booking.controller.js";

import {
  createBookingValidation,
} from "./booking.validation.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  createBookingValidation,
  createBooking
);

router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  getAllBookings
);

router.get(
  "/my-bookings",
  authMiddleware,
  getMyBookings
);

router.get(
  "/:id",
  getBookingById
);

router.patch(
  "/cancel/:id",
  cancelBooking
);

router.get(
  "/:id/ticket",
  downloadTicket
);

router.get(
  "/ticket/:id",
  downloadTicket
);

export default router;