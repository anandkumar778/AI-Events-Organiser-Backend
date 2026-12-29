import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: process.env.PORT || 8000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGO_URI:
    process.env.MONGO_URI ||
    "mongodb://127.0.0.1:27017/ai-events-organiser",
  JWT_SECRET: process.env.JWT_SECRET || "supersecretkey",
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || "",
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || "",
  EMAIL_HOST: process.env.EMAIL_HOST || "smtp.mailtrap.io",
  EMAIL_PORT: process.env.EMAIL_PORT
    ? Number(process.env.EMAIL_PORT)
    : 587,
  EMAIL_USER: process.env.EMAIL_USER || "",
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD || "",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
  UPI_ID: process.env.UPI_ID || "",
  MERCHANT_NAME: process.env.MERCHANT_NAME || "AI Events Organiser",
};

