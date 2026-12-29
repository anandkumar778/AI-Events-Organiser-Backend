import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    userId: {
      type: String,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
    },
    eventId: {
      type: String,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "paid"],
      default: "pending",
    },
    bookingStatus: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "paid", "refunded"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "success", "failed", "paid", "refunded"],
      default: "pending",
    },
    razorpayOrderId: {
      type: String,
    },
    razorpayPaymentId: {
      type: String,
    },
    attendeeInfo: {
      type: Array,
      default: [],
    },
    ticketGenerated: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

bookingSchema.pre("save", function () {
  if (this.user && !this.userId) {
    this.userId = this.user.toString();
  } else if (this.userId && !this.user && mongoose.Types.ObjectId.isValid(this.userId)) {
    this.user = this.userId;
  }

  if (this.event && !this.eventId) {
    this.eventId = this.event.toString();
  } else if (this.eventId && !this.event && mongoose.Types.ObjectId.isValid(this.eventId)) {
    this.event = this.eventId;
  }

  if (this.status && !this.bookingStatus) {
    this.bookingStatus = this.status;
  } else if (this.bookingStatus && !this.status) {
    this.status = this.bookingStatus;
  }
});

const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

export default Booking;