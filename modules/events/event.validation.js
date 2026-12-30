import mongoose from "mongoose";
import { EVENT_CATEGORIES, EVENT_STATUSES } from "./event.model.js";

const buildLocation = (venue, city, fallbackLocation) => {
  if (venue && city) return `${venue}, ${city}`;
  if (fallbackLocation) return fallbackLocation;
  return venue || city || "";
};

const normalizeStatus = (value) => {
  if (value === undefined || value === null || value === "") return undefined;
  return String(value).trim().toLowerCase();
};

const parseEventDate = (rawDate) => {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
};

export const validateEventId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid event ID format",
    });
  }
  next();
};

export const createEventValidation = (req, res, next) => {
  const body = req.body || {};

  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const category = String(body.category || "").trim();
  const rawDate = body.eventDate || body.dateTime || body.date;
  const eventTime = String(body.eventTime || body.time || "18:00").trim();
  const venue = String(body.venue || "").trim();
  const city = String(body.city || "").trim();
  const location = buildLocation(venue, city, String(body.location || "").trim());

  const budgetRaw = body.budget !== undefined ? body.budget : undefined;
  const priceRaw =
    body.ticketPrice !== undefined
      ? body.ticketPrice
      : body.price !== undefined
      ? body.price
      : 0;
  const budget = budgetRaw !== undefined && budgetRaw !== "" ? Number(budgetRaw) : Number(priceRaw) || 0;
  const ticketPrice = Number(priceRaw);

  const guestCountRaw =
    body.guestCount !== undefined && body.guestCount !== ""
      ? body.guestCount
      : body.capacity || body.totalSeats;
  const guestCount = Number(guestCountRaw);
  const totalSeats = Number(body.totalSeats || body.capacity || guestCount || 0);
  const availableSeats =
    body.availableSeats !== undefined && body.availableSeats !== ""
      ? Number(body.availableSeats)
      : totalSeats;

  const status = normalizeStatus(body.status) || "upcoming";
  const organizer = body.organizer || (req.user ? req.user.id : null);

  if (!title) {
    return res.status(400).json({ success: false, message: "Event title is required" });
  }
  if (!description) {
    return res.status(400).json({ success: false, message: "Event description is required" });
  }
  if (!category || !EVENT_CATEGORIES.includes(category)) {
    return res.status(400).json({
      success: false,
      message: `Invalid event category. Allowed: ${EVENT_CATEGORIES.slice(0, 10).join(", ")}`,
    });
  }
  if (!rawDate) {
    return res.status(400).json({ success: false, message: "Event date is required" });
  }
  const eventDate = parseEventDate(rawDate);
  if (!eventDate) {
    return res.status(400).json({ success: false, message: "Invalid event date format" });
  }
  if (!location) {
    return res.status(400).json({
      success: false,
      message: "Venue/City or location is required",
    });
  }
  if (!Number.isFinite(totalSeats) || totalSeats < 1) {
    return res.status(400).json({
      success: false,
      message: "Guest count / total seats must be at least 1",
    });
  }
  if (!Number.isFinite(budget) || budget < 0) {
    return res.status(400).json({
      success: false,
      message: "Budget must be a non-negative number",
    });
  }
  if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
    return res.status(400).json({
      success: false,
      message: "Ticket price must be a non-negative number",
    });
  }
  if (!EVENT_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be upcoming, completed, or cancelled",
    });
  }
  if (!organizer) {
    return res.status(401).json({ success: false, message: "Organizer authentication required" });
  }

  let bannerImage = String(body.bannerImage || body.eventImage || "").trim();
  if (req.file) {
    bannerImage = `/uploads/${req.file.filename}`;
  }

  req.body = {
    title,
    description,
    category,
    eventDate,
    eventTime,
    venue: venue || location.split(",")[0].trim(),
    city: city || (location.includes(",") ? location.split(",").slice(1).join(",").trim() : location),
    location,
    budget,
    ticketPrice: Number.isFinite(ticketPrice) && ticketPrice >= 0 ? ticketPrice : 0,
    guestCount: Number.isFinite(guestCount) && guestCount >= 0 ? guestCount : totalSeats,
    totalSeats,
    availableSeats: Number.isFinite(availableSeats) && availableSeats >= 0 ? availableSeats : totalSeats,
    bannerImage,
    status,
    organizer,
  };

  next();
};

export const updateEventValidation = (req, res, next) => {
  const body = req.body || {};
  const updateData = {};

  if (body.title !== undefined) {
    const title = String(body.title).trim();
    if (!title) {
      return res.status(400).json({ success: false, message: "Event title cannot be empty" });
    }
    updateData.title = title;
  }

  if (body.description !== undefined) {
    const description = String(body.description).trim();
    if (!description) {
      return res.status(400).json({ success: false, message: "Event description cannot be empty" });
    }
    updateData.description = description;
  }

  if (body.category !== undefined) {
    const category = String(body.category).trim();
    if (!EVENT_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid event category. Allowed: ${EVENT_CATEGORIES.slice(0, 10).join(", ")}`,
      });
    }
    updateData.category = category;
  }

  if (body.eventDate !== undefined || body.dateTime !== undefined || body.date !== undefined) {
    const parsed = parseEventDate(body.eventDate || body.dateTime || body.date);
    if (!parsed) {
      return res.status(400).json({ success: false, message: "Invalid event date format" });
    }
    updateData.eventDate = parsed;
  }

  if (body.eventTime !== undefined || body.time !== undefined) {
    updateData.eventTime = String(body.eventTime ?? body.time).trim();
  }

  if (body.venue !== undefined) updateData.venue = String(body.venue).trim();
  if (body.city !== undefined) updateData.city = String(body.city).trim();
  if (body.location !== undefined || body.venue !== undefined || body.city !== undefined) {
    const loc = buildLocation(updateData.venue, updateData.city, body.location ? String(body.location).trim() : "");
    if (loc) updateData.location = loc;
  }

  if (body.budget !== undefined && body.budget !== "") {
    const budget = Number(body.budget);
    if (!Number.isFinite(budget) || budget < 0) {
      return res.status(400).json({ success: false, message: "Budget must be a non-negative number" });
    }
    updateData.budget = budget;
  }

  if (body.ticketPrice !== undefined || body.price !== undefined) {
    const rawPrice = body.ticketPrice !== undefined ? body.ticketPrice : body.price;
    const price = Number(rawPrice);
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ success: false, message: "Ticket price must be a non-negative number" });
    }
    updateData.ticketPrice = price;
  }

  if (body.guestCount !== undefined && body.guestCount !== "") {
    const guestCount = Number(body.guestCount);
    if (!Number.isFinite(guestCount) || guestCount < 0) {
      return res.status(400).json({ success: false, message: "Guest count must be a non-negative number" });
    }
    updateData.guestCount = guestCount;
    if (body.totalSeats === undefined && body.capacity === undefined && guestCount >= 1) {
      updateData.totalSeats = guestCount;
    }
  }

  if (body.totalSeats !== undefined || body.capacity !== undefined) {
    const seats = Number(body.totalSeats ?? body.capacity);
    if (!Number.isFinite(seats) || seats < 1) {
      return res.status(400).json({ success: false, message: "Total seats must be at least 1" });
    }
    updateData.totalSeats = seats;
  }

  if (body.availableSeats !== undefined && body.availableSeats !== "") {
    const availableSeats = Number(body.availableSeats);
    if (!Number.isFinite(availableSeats) || availableSeats < 0) {
      return res.status(400).json({ success: false, message: "Available seats must be a non-negative number" });
    }
    updateData.availableSeats = availableSeats;
  }

  if (body.status !== undefined) {
    const status = normalizeStatus(body.status);
    if (!status || !EVENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be upcoming, completed, or cancelled",
      });
    }
    updateData.status = status;
  }

  if (req.file) {
    updateData.bannerImage = `/uploads/${req.file.filename}`;
  } else if (body.bannerImage !== undefined || body.eventImage !== undefined) {
    updateData.bannerImage = String(body.bannerImage ?? body.eventImage).trim();
  }

  req.body = updateData;
  next();
};
