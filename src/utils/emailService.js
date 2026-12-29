import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.EMAIL_HOST,
  port: env.EMAIL_PORT,
  secure: env.EMAIL_PORT === 465,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASSWORD,
  },
});

export const sendEmail = async ({ to, subject, text, html }) => {
  const message = {
    from: env.EMAIL_USER,
    to,
    subject,
    text,
    html,
  };

  return transporter.sendMail(message);
};

export const sendPaymentConfirmationEmail = async ({ userEmail, userName, bookingReference, eventTitle, amount }) => {
  return sendEmail({
    to: userEmail,
    subject: "Your booking is confirmed",
    html: `
      <h1>Booking Confirmed</h1>
      <p>Hello ${userName},</p>
      <p>Your booking for <strong>${eventTitle}</strong> has been confirmed.</p>
      <p>Booking reference: <strong>${bookingReference}</strong></p>
      <p>Amount paid: ₹${amount}</p>
      <p>Click below to download your ticket after payment confirmation.</p>
      <p><a href="${env.CLIENT_URL}/bookings">View your bookings</a></p>
    `,
    text: `Hello ${userName}, your booking for ${eventTitle} is confirmed. Booking reference: ${bookingReference}. Amount paid: ₹${amount}.`,
  });
};

export const sendRefundNotificationEmail = async ({ userEmail, userName, bookingReference, amount }) => {
  return sendEmail({
    to: userEmail,
    subject: "Refund Initiated",
    html: `
      <h1>Refund Initiated</h1>
      <p>Hello ${userName},</p>
      <p>Your refund for booking <strong>${bookingReference}</strong> has been initiated.</p>
      <p>Amount: ₹${amount}</p>
      <p>The refund will reflect in your account shortly.</p>
    `,
    text: `Hello ${userName}, your refund for booking ${bookingReference} has been initiated. Amount: ₹${amount}.`,
  });
};
