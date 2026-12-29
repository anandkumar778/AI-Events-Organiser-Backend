import Booking from "./booking.model.js";

export const createBookingRepo = async (
  data
) => {
  return Booking.create(data);
};

export const getAllBookingsRepo =
  async () => {
    return Booking.find()
      .populate("user", "name email")
      .populate("event", "title eventDate location");
  };

export const getMyBookingsRepo =
  async (userId) => {
    return Booking.find({ $or: [{ user: userId }, { userId: userId }] })
      .populate("user", "name email")
      .populate("event", "title eventDate location");
  };

export const getBookingByIdRepo =
  async (id) => {
    return Booking.findById(id)
      .populate("user", "name email")
      .populate("event", "title eventDate location");
  };

export const cancelBookingRepo =
  async (id) => {
    return Booking.findByIdAndUpdate(
      id,
      {
        status: "cancelled",
        bookingStatus: "cancelled",
      },
      {
        new: true,
      }
    );
  };