import {
  createBookingService,
  getAllBookingsService,
  getBookingByIdService,
  cancelBookingService,
  getMyBookingsService,
  downloadTicketService,
} from "./booking.service.js";

export const createBooking =
  async (req, res) => {
    try {
      const userId = req.user?.id || req.user?._id;
      const eventId = req.body.event || req.body.eventId;
      const quantity = Number(req.body.quantity || req.body.ticketCount || 1);

      const payload = {
        ...req.body,
        event: eventId,
        eventId: eventId,
        quantity: quantity,
        user: userId,
        userId: userId,
      };

      const booking =
        await createBookingService(
          payload
        );

      res.status(201).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getAllBookings =
  async (req, res) => {
    try {
      const bookings =
        await getAllBookingsService();

      res.status(200).json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getMyBookings =
  async (req, res) => {
    try {
      const bookings =
        await getMyBookingsService(req.user.id);

      res.status(200).json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getBookingById =
  async (req, res) => {
    try {
      const booking =
        await getBookingByIdService(
          req.params.id
        );

      res.status(200).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

export const cancelBooking =
  async (req, res) => {
    try {
      const booking =
        await cancelBookingService(
          req.params.id
        );

      res.status(200).json({
        success: true,
        message:
          "Booking cancelled",
        data: booking,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const downloadTicket = async (req, res) => {
  try {
    await downloadTicketService(req.params.id, res);
  } catch (error) {
    if (res.headersSent) {
      console.error("Error generating PDF after headers sent:", error);
      return;
    }

    let statusCode = 500;
    const message = error.message || "Internal server error";

    if (message.includes("Payment required")) {
      statusCode = 402;
    } else if (message.includes("Booking not found")) {
      statusCode = 404;
    } else if (message.includes("cancelled")) {
      statusCode = 400;
    }

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};