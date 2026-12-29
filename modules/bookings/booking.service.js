import Event from "../events/event.model.js";
import PDFDocument from "pdfkit";
import Payment from "../payments/payment.model.js";

import {
  createBookingRepo,
  getAllBookingsRepo,
  getBookingByIdRepo,
  cancelBookingRepo,
  getMyBookingsRepo,
} from "./booking.repository.js";

export const createBookingService =
  async (payload) => {
    const event =
      await Event.findById(
        payload.event
      );

    if (!event) {
      throw new Error(
        "Event not found"
      );
    }

    if (
      event.availableSeats <
      payload.quantity
    ) {
      throw new Error(
        "Seats not available"
      );
    }

    const totalAmount =
      event.ticketPrice *
      payload.quantity;
    const paymentStatus = totalAmount > 0 ? "pending" : "success";

    event.availableSeats -=
      payload.quantity;

    await event.save();

    const booking = await createBookingRepo({
      ...payload,
      totalAmount,
      status: "confirmed",
      bookingStatus: "confirmed",
      paymentStatus,
    });

    if (payload.user) {
      await Payment.create({
        user: payload.user,
        booking: booking._id,
        amount: totalAmount,
        currency: "INR",
        paymentMethod: "razorpay",
        paymentStatus,
      });
    }

    return booking;
  };

export const getAllBookingsService =
  async () => {
    return getAllBookingsRepo();
  };

export const getMyBookingsService =
  async (userId) => {
    return getMyBookingsRepo(userId);
  };

export const getBookingByIdService =
  async (id) => {
    const booking =
      await getBookingByIdRepo(id);

    if (!booking) {
      throw new Error(
        "Booking not found"
      );
    }

    return booking;
  };

export const cancelBookingService =
  async (id) => {
    const booking = await getBookingByIdRepo(id);
    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.bookingStatus !== "cancelled") {
      const eventId = booking.event?._id || booking.event;
      if (eventId) {
        const event = await Event.findById(eventId);
        if (event) {
          event.availableSeats += booking.quantity;
          await event.save();
        }
      }
    }

    return cancelBookingRepo(id);
  };

import QRCode from "qrcode";
import mongoose from "mongoose";

export const downloadTicketService = async (id, res) => {
  let booking = null;

  // Support demo / sample ticket generation for quick testing
  if (id === "sample" || id === "demo" || id === "test") {
    booking = {
      _id: "DEMO-" + Date.now().toString().slice(-6),
      event: {
        title: "AI & Tech Innovators Summit 2026",
        eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        location: "Convention Hall A, Tech Park",
        ticketPrice: 499,
      },
      user: {
        name: "Demo Attendee",
        email: "attendee@example.com",
      },
      quantity: 1,
      totalAmount: 499,
      paymentStatus: "success",
      bookingStatus: "confirmed",
      razorpayPaymentId: "pay_demo_" + Date.now().toString().slice(-6),
    };
  }

  // 1. Try finding booking directly by ID
  if (!booking && mongoose.isValidObjectId(id)) {
    booking = await getBookingByIdRepo(id).catch(() => null);
  }

  // 2. Try finding by Ticket (ID or ticketNumber or booking ref)
  let ticketDoc = null;
  if (!booking) {
    try {
      const Ticket = (await import("../../src/models/Ticket.js")).default;
      ticketDoc = await Ticket.findOne({
        $or: [
          ...(mongoose.isValidObjectId(id) ? [{ _id: id }] : []),
          { ticketNumber: id },
          ...(mongoose.isValidObjectId(id) ? [{ booking: id }] : []),
        ],
      }).catch(() => null);

      if (ticketDoc && ticketDoc.booking && !booking) {
        booking = await getBookingByIdRepo(ticketDoc.booking).catch(() => null);
      }
    } catch (err) {
      console.error("Error looking up ticket doc:", err);
    }
  }

  // 3. Try finding by Payment (ID or razorpay IDs)
  if (!booking) {
    try {
      const Payment = (await import("../payments/payment.model.js")).default;
      const payment = await Payment.findOne({
        $or: [
          ...(mongoose.isValidObjectId(id) ? [{ _id: id }] : []),
          { razorpayPaymentId: id },
          { razorpayOrderId: id },
          ...(mongoose.isValidObjectId(id) ? [{ booking: id }] : []),
        ],
      }).catch(() => null);

      if (payment && payment.booking) {
        booking = await getBookingByIdRepo(payment.booking).catch(() => null);
      }
    } catch (err) {
      console.error("Error looking up payment doc:", err);
    }
  }

  if (!booking) {
    throw new Error("Booking not found. Please provide a valid bookingId, ticketId, or paymentId.");
  }

  // Ensure event is populated if it's just an ObjectId
  if (booking.event && (typeof booking.event === "string" || !booking.event.title)) {
    try {
      booking.event = await Event.findById(booking.event).catch(() => booking.event);
    } catch (err) {
      console.error("Error populating event:", err);
    }
  }

  // Ensure user is populated if it's just an ObjectId
  if (booking.user && (typeof booking.user === "string" || !booking.user.name)) {
    try {
      const User = (await import("../users/user.model.js")).default;
      booking.user = await User.findById(booking.user).catch(() => booking.user);
    } catch (err) {
      console.error("Error populating user:", err);
    }
  }

  const isPaid =
    booking.paymentStatus === "success" ||
    booking.paymentStatus === "paid" ||
    booking.bookingStatus === "paid" ||
    booking.status === "paid" ||
    booking.totalAmount === 0;

  if (!isPaid) {
    throw new Error("Payment required before downloading ticket (Booking status is pending)");
  }

  if (booking.bookingStatus === "cancelled" || booking.status === "cancelled") {
    throw new Error("Cannot download ticket for cancelled booking");
  }

  // If no ticket record exists yet, create one for future reference
  if (!ticketDoc && booking._id && !booking._id.toString().startsWith("DEMO-")) {
    try {
      const Ticket = (await import("../../src/models/Ticket.js")).default;
      ticketDoc = await Ticket.findOne({ booking: booking._id });
      if (!ticketDoc) {
        const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${Math.random()
          .toString(36)
          .substring(2, 6)
          .toUpperCase()}`;
        const userId =
          (booking.user && typeof booking.user === "object" ? booking.user._id : booking.user) ||
          booking.userId;
        if (userId) {
          ticketDoc = await Ticket.create({
            user: userId,
            booking: booking._id,
            ticketNumber,
          }).catch(() => null);
        }
      }
    } catch (err) {
      console.error("Error creating ticket document:", err);
    }
  }

  const ticketNumber =
    ticketDoc?.ticketNumber ||
    `TKT-${booking._id.toString().slice(-8).toUpperCase()}`;

  const doc = new PDFDocument({ margin: 15, size: "A5", layout: "landscape" });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=ticket-${ticketNumber}.pdf`
  );

  doc.pipe(res);

  // Background Card
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  doc
    .roundedRect(15, 15, pageWidth - 30, pageHeight - 30, 10)
    .fillAndStroke("#ffffff", "#e2e8f0");

  // Top header banner (Modern dark purple / indigo)
  doc
    .roundedRect(15, 15, pageWidth - 30, 60, 10)
    .fill("#4f46e5");

  doc
    .rect(15, 45, pageWidth - 30, 30)
    .fill("#4f46e5");

  // Brand Name
  doc
    .fillColor("#ffffff")
    .fontSize(18)
    .font("Helvetica-Bold")
    .text("AI EVENTS ORGANISER", 35, 28);

  doc
    .fontSize(10)
    .font("Helvetica")
    .fillColor("#c7d2fe")
    .text("OFFICIAL ENTRY PASS", 35, 48);

  // Status Badge on Header Right
  doc
    .roundedRect(pageWidth - 140, 28, 105, 24, 6)
    .fill("#10b981");

  doc
    .fillColor("#ffffff")
    .fontSize(10)
    .font("Helvetica-Bold")
    .text("PAID & CONFIRMED", pageWidth - 140, 35, { width: 105, align: "center" });

  // Event Details Section
  const eventTitle = booking.event?.title || "Special Event";
  const rawDate = booking.event?.eventDate || booking.event?.date;
  const eventDate = rawDate
    ? new Date(rawDate).toLocaleDateString("en-IN", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Date TBA";
  const eventLocation = booking.event?.location || booking.event?.venue || "Main Venue";
  const attendeeName = booking.user?.name || "Event Attendee";
  const attendeeEmail = booking.user?.email || "";
  const paymentId = booking.razorpayPaymentId || "Verified";

  doc
    .fillColor("#1e293b")
    .fontSize(16)
    .font("Helvetica-Bold")
    .text(eventTitle, 35, 90, { width: 330 });

  doc
    .fillColor("#64748b")
    .fontSize(9)
    .font("Helvetica")
    .text(`Ticket No: ${ticketNumber}  |  Booking Ref: ${booking._id}`, 35, doc.y + 3);

  // Left Details Grid
  let currY = doc.y + 12;
  const col1X = 35;
  const col2X = 180;

  // Row 1: Attendee & Date
  doc.fontSize(8).font("Helvetica-Bold").fillColor("#94a3b8").text("ATTENDEE", col1X, currY);
  doc.text("DATE & TIME", col2X, currY);
  currY += 10;
  doc.fontSize(10).font("Helvetica").fillColor("#0f172a").text(attendeeName, col1X, currY);
  doc.text(eventDate, col2X, currY);
  if (attendeeEmail) {
    currY += 12;
    doc.fontSize(8).fillColor("#64748b").text(attendeeEmail, col1X, currY);
  }

  // Row 2: Venue & Quantity
  currY += 16;
  doc.fontSize(8).font("Helvetica-Bold").fillColor("#94a3b8").text("LOCATION / VENUE", col1X, currY);
  doc.text("TICKETS", col2X, currY);
  currY += 10;
  doc.fontSize(10).font("Helvetica").fillColor("#0f172a").text(eventLocation, col1X, currY, { width: 135 });
  doc.text(`${booking.quantity || 1} Ticket(s)`, col2X, currY);

  // Row 3: Amount & Payment ID
  currY += 24;
  doc.fontSize(8).font("Helvetica-Bold").fillColor("#94a3b8").text("TOTAL AMOUNT PAID", col1X, currY);
  doc.text("PAYMENT ID", col2X, currY);
  currY += 10;
  doc.fontSize(11).font("Helvetica-Bold").fillColor("#059669").text(`INR ${booking.totalAmount}`, col1X, currY);
  doc.fontSize(9).font("Helvetica").fillColor("#334155").text(paymentId, col2X, currY);

  // QR Code on the Right (Clean readable text with all booking details for Google Lens)
  try {
    const bookingDateStr = booking.createdAt
      ? new Date(booking.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A";

    let totalEventsBooked = 1;
    try {
      const BookingModel = mongoose.models.Booking;
      const userIdForCount = booking.user?._id || booking.user || booking.userId;
      if (BookingModel && userIdForCount) {
        totalEventsBooked = await BookingModel.countDocuments({
          $or: [
            { user: userIdForCount },
            { userId: userIdForCount.toString() },
          ],
          status: { $ne: "cancelled" },
        });
      }
    } catch {
      totalEventsBooked = 1;
    }

    const qrLines = [
      "AI EVENTS ORGANISER",
      `Ticket: ${ticketNumber}`,
      `Event: ${eventTitle}`,
      `Name: ${attendeeName}`,
      `Booked: ${bookingDateStr}`,
      `Event Date: ${eventDate}`,
      `Venue: ${eventLocation}`,
      `Tickets: ${booking.quantity || 1}`,
      `Total Events Booked: ${totalEventsBooked}`,
      `Paid: INR ${booking.totalAmount}`,
      `Pay ID: ${paymentId}`,
      `Status: ${String(booking.paymentStatus || booking.status || "PAID").toUpperCase()}`,
    ];
    const qrData = qrLines.join("\n");

    const qrBuffer = await QRCode.toBuffer(qrData, {
      width: 500,
      margin: 4,
      errorCorrectionLevel: "L",
      color: { dark: "#000000", light: "#ffffff" },
    });

    const qrX = pageWidth - 178;
    const qrY = 82;
    doc.image(qrBuffer, qrX, qrY, { width: 145, height: 145 });
    doc
      .fontSize(7)
      .font("Helvetica")
      .fillColor("#64748b")
      .text("Scan for Full Details", qrX, qrY + 148, { width: 145, align: "center" });
  } catch (qrErr) {
    console.error("QR Generation error in ticket:", qrErr);
  }

  // Footer note
  doc
    .fontSize(8)
    .font("Helvetica")
    .fillColor("#94a3b8")
    .text("Please present this ticket at the event entrance. Valid with Government Photo ID.", 35, pageHeight - 36, {
      width: pageWidth - 70,
      align: "center",
      lineBreak: false,
    });

  doc.end();
};