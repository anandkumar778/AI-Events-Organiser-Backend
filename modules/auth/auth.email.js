import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD || process.env.EMAIL_PASS,
  },
});

/**
 * Email Verification Mail
 */
export const sendVerificationEmail = async (
  email,
  token
) => {
  const verificationUrl =
    `${process.env.CLIENT_URL}/verify-email/${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify Your Email",
    html: `
      <h2>Welcome to AI Events Organiser</h2>

      <p>
        Click the button below to verify your email.
      </p>

      <a
        href="${verificationUrl}"
        style="
          background:#2563eb;
          color:white;
          padding:12px 20px;
          text-decoration:none;
          border-radius:5px;
        "
      >
        Verify Email
      </a>

      <p>
        If you did not create this account,
        please ignore this email.
      </p>
    `,
  });
};

/**
 * Forgot Password Mail
 */
export const sendResetPasswordEmail =
  async (email, token) => {

    const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
    const resetUrl =
      `${clientUrl}/auth/reset-password?token=${encodeURIComponent(token)}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Reset Password",
      html: `
        <h2>Password Reset Request</h2>

        <p>
          Click the button below
          to reset your password.
        </p>

        <a
          href="${resetUrl}"
          style="
            background:#dc2626;
            color:white;
            padding:12px 20px;
            text-decoration:none;
            border-radius:5px;
          "
        >
          Reset Password
        </a>

        <p>
          If you didn't request a password reset,
          please ignore this email.
        </p>
      `,
    });
  };