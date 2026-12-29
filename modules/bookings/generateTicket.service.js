// servers/modules/bookings/generateTicket.service.js
import Ticket from "../../src/models/Ticket.js";
import { getBookingByIdService } from "./booking.service.js";

/**
 * Generate a ticket for a paid booking.
 * @param {string} bookingId - Mongo ObjectId of the booking.
 * @returns {Promise<Object>} The created Ticket document.
 */
export const generateTicketService = async (bookingId) => {
  // Fetch booking to ensure it exists and is paid
  const booking = await getBookingByIdService(bookingId);
  if (!booking) {
    throw new Error("Booking not found");
  }
  if (booking.paymentStatus !== "success") {
    throw new Error("Payment not completed for this booking");
  }

  // Check if a ticket already exists for this booking
  const existing = await Ticket.findOne({ booking: bookingId });
  if (existing) {
    return existing; // Idempotent
  }

  // Generate a unique ticket number
  const ticketNumber = `TICKET-${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;

  const ticket = new Ticket({
    user: booking.user || booking.userId,
    booking: bookingId,
    ticketNumber,
  });

  await ticket.save();
  return ticket;
};
