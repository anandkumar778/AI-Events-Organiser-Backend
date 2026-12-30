import mongoose from "mongoose";

export const EVENT_CATEGORIES = [
  "Birthday Party",
  "Wedding",
  "Corporate Event",
  "Anniversary",
  "Baby Shower",
  "Engagement",
  "College Fest",
  "Farewell",
  "Music Concert",
  "Festival Event",
  "Other Events",
  // Legacy categories kept for backward compatibility with existing records
  "Conference",
  "Workshop",
  "Seminar",
  "Festival",
  "Concert",
  "Meetup",
];

export const EVENT_STATUSES = ["upcoming", "completed", "cancelled"];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: EVENT_CATEGORIES,
    },

    eventDate: {
      type: Date,
      required: true,
    },

    eventTime: {
      type: String,
      default: "18:00",
      trim: true,
    },

    venue: {
      type: String,
      default: "",
      trim: true,
    },

    city: {
      type: String,
      default: "",
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    budget: {
      type: Number,
      default: 0,
      min: 0,
    },

    ticketPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    guestCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },

    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },

    bannerImage: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: EVENT_STATUSES,
      default: "upcoming",
      lowercase: true,
      trim: true,
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
export default Event;
