import express from "express";
import cors from "cors";
import path from "path";

import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import eventRoutes from "./modules/events/event.routes.js";
import bookingRoutes from "./modules/bookings/booking.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import paymentRoutes from "./modules/payments/payment.routes.js";
import razorpayRoutes from "./modules/razorpay/razorpay.routes.js";
import ticketRoutes from "./modules/tickets/ticket.routes.js";


const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://ai-events-organiser-nine.vercel.app",
  "https://ai-events-organiser.onrender.com",
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
  ...(process.env.CORS_ORIGINS || "").split(",").map((origin) => origin.trim()),
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use("/uploads", express.static(path.resolve("uploads")));

app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.originalUrl}`);
  if (req.method !== "GET" && req.body && Object.keys(req.body).length > 0) {
    console.log("BODY:", req.body);
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/razorpay", razorpayRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/ticket", ticketRoutes);


app.get("/", (req, res) => {
  res.status(200).json({
    message: "AI Events Organiser API Running Successfully",
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
  });
});

export default app;