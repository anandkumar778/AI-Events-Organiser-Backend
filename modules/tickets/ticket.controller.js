import {
  getTicketDetailsService,
  getMyTicketsService,
  downloadTicketPdfService,
  verifyAndCheckInTicketService,
} from "./ticket.service.js";

/**
 * Verify and Check-in Ticket (Scanner API)
 */
export const verifyTicketCheckIn = async (req, res) => {
  try {
    const { ticketCode } = req.body;
    const result = await verifyAndCheckInTicketService(ticketCode);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to verify ticket",
    });
  }
};

/**
 * Get ticket details (JSON)
 */
export const getTicketDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const format = req.query.format;

    // If query format is pdf, trigger download directly
    if (format === "pdf") {
      return await downloadTicketPdfService(id, res);
    }

    const ticket = await getTicketDetailsService(id);
    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message || "Ticket not found",
    });
  }
};

/**
 * Download Ticket PDF
 */
export const downloadTicket = async (req, res) => {
  try {
    const { id } = req.params;
    await downloadTicketPdfService(id, res);
  } catch (error) {
    if (res.headersSent) {
      console.error("Error generating ticket PDF after headers sent:", error);
      return;
    }

    let statusCode = 400;
    const message = error.message || "Failed to download ticket";

    if (message.includes("not found")) {
      statusCode = 404;
    } else if (message.includes("Payment required")) {
      statusCode = 402;
    }

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Get current user's tickets
 */
export const getMyTickets = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const tickets = await getMyTicketsService(userId);
    res.status(200).json({
      success: true,
      data: tickets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch tickets",
    });
  }
};
