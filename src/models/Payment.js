import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    paymentMethod: { type: String, enum: ["razorpay", "upi", "card", "netbanking"], default: "razorpay" },
    paymentStatus: { type: String, enum: ["pending", "success", "failed", "refunded"], default: "pending" },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    razorpaySignature: { type: String, default: "" },
    transactionId: { type: String, default: "" },
    refundId: { type: String, default: "" },
    refundStatus: { type: String, enum: ["pending", "processed", "failed", "none"], default: "none" },
    failureReason: { type: String, default: "" },
  },
  { timestamps: true }
);

const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export default Payment;
