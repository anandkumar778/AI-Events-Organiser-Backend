import express from "express";
import {
  getTicketDetails,
  downloadTicket,
  getMyTickets,
  verifyTicketCheckIn,
} from "./ticket.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Verify and Check-in Ticket (Organizer Scanner)
router.post("/check-in", verifyTicketCheckIn);

// Get logged-in user tickets
router.get("/my-tickets", authMiddleware, getMyTickets);

// Download ticket PDF endpoints
router.get("/download/:id", downloadTicket);
router.get("/:id/download", downloadTicket);
router.get("/:id/pdf", downloadTicket);

// Get ticket details or download with ?format=pdf
router.get("/:id", getTicketDetails);

export default router;
