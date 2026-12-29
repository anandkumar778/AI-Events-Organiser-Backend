import mongoose from "mongoose";
import Ticket from "../../src/models/Ticket.js";
import { getBookingByIdRepo } from "../bookings/booking.repository.js";
import { downloadTicketService } from "../bookings/booking.service.js";

/**
 * Get ticket details by ID or Ticket Number or Booking ID
 */
export const getTicketDetailsService = async (id) => {
  let ticket = null;

  if (mongoose.isValidObjectId(id)) {
    ticket = await Ticket.findById(id)
      .populate("user", "name email")
      .populate({
        path: "booking",
        populate: { path: "event", select: "title eventDate location ticketPrice image" },
      });
  }

  if (!ticket) {
    ticket = await Ticket.findOne({
      $or: [
        { ticketNumber: id },
        ...(mongoose.isValidObjectId(id) ? [{ booking: id }] : []),
      ],
    })
      .populate("user", "name email")
      .populate({
        path: "booking",
        populate: { path: "event", select: "title eventDate location ticketPrice image" },
      });
  }

  // If no Ticket doc found, try to resolve from Booking
  if (!ticket && mongoose.isValidObjectId(id)) {
    const booking = await getBookingByIdRepo(id);
    if (booking) {
      return {
        booking,
        ticketNumber: `TKT-${booking._id.toString().slice(-8).toUpperCase()}`,
        status: booking.paymentStatus === "success" || booking.status === "paid" ? "VALID" : "PENDING",
      };
    }
  }

  if (!ticket) {
    throw new Error("Ticket not found");
  }

  return ticket;
};

/**
 * Get all tickets for a specific user
 */
export const getMyTicketsService = async (userId) => {
  return Ticket.find({ user: userId })
    .populate("user", "name email")
    .populate({
      path: "booking",
      populate: { path: "event", select: "title eventDate location ticketPrice image" },
    })
    .sort({ createdAt: -1 });
};

/**
 * Download ticket PDF wrapper
 */
export const downloadTicketPdfService = async (id, res) => {
  return downloadTicketService(id, res);
};

/**
 * Verify and Check-in Ticket (for QR code scan)
 */
export const verifyAndCheckInTicketService = async (ticketCode) => {
  let cleanedCode = String(ticketCode || "").trim();
  if (!cleanedCode) {
    throw new Error("Ticket reference code is required");
  }

  // Extract Ticket Number if scanned QR contains multi-line readable details
  const ticketMatch = cleanedCode.match(/Ticket:\s*([^\r\n]+)/i);
  if (ticketMatch && ticketMatch[1]) {
    cleanedCode = ticketMatch[1].trim();
  }

  // Find ticket or booking
  let ticket = null;
  if (mongoose.isValidObjectId(cleanedCode)) {
    ticket = await Ticket.findById(cleanedCode)
      .populate("user", "name email")
      .populate({
        path: "booking",
        populate: { path: "event", select: "title eventDate location" },
      });
  }

  if (!ticket) {
    ticket = await Ticket.findOne({ ticketNumber: cleanedCode })
      .populate("user", "name email")
      .populate({
        path: "booking",
        populate: { path: "event", select: "title eventDate location" },
      });
  }

  let booking = null;
  if (ticket && ticket.booking) {
    booking = ticket.booking;
  } else {
    // Try resolving from Booking directly
    if (mongoose.isValidObjectId(cleanedCode)) {
      booking = await getBookingByIdRepo(cleanedCode);
    }
  }

  if (!booking && !ticket) {
    return {
      success: false,
      status: "INVALID",
      message: "Ticket not found in system or invalid QR code",
    };
  }

  // Check payment status
  const paymentPaid = String(booking?.paymentStatus || "").toLowerCase() === "paid" ||
                      String(booking?.paymentStatus || "").toLowerCase() === "success";

  if (!paymentPaid) {
    return {
      success: false,
      status: "UNPAID",
      message: "Payment is pending for this ticket. Entry denied.",
      bookingReference: booking?.bookingReference || cleanedCode,
      eventTitle: booking?.event?.title || booking?.eventTitle,
    };
  }

  if (ticket && ticket.checkedIn) {
    return {
      success: false,
      status: "ALREADY_USED",
      message: `Ticket already used and checked in at ${new Date(ticket.checkedInAt).toLocaleTimeString("en-IN")}`,
      ticketNumber: ticket.ticketNumber,
      checkedInAt: ticket.checkedInAt,
      attendeeName: ticket.user?.name || booking?.userName || "Attendee",
      eventTitle: booking?.event?.title || booking?.eventTitle,
    };
  }

  // Mark check in
  if (ticket) {
    ticket.checkedIn = true;
    ticket.checkedInAt = new Date();
    await ticket.save();
  }

  return {
    success: true,
    status: "VERIFIED",
    message: "Ticket Verified Successfully! Access Granted.",
    ticketNumber: ticket?.ticketNumber || `TKT-${booking._id.toString().slice(-8).toUpperCase()}`,
    eventTitle: booking?.event?.title || booking?.eventTitle,
    attendeeName: ticket?.user?.name || booking?.userName || "Verified Guest",
    ticketCount: booking?.ticketCount || 1,
    checkedInAt: new Date(),
  };
};
