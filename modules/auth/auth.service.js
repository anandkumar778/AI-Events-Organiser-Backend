import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { env } from "../../config/env.js";
import { sendResetPasswordEmail } from "./auth.email.js";
import {
  createUser,
  findUserByEmail,
  findUserByRefreshToken,
  findUserByPasswordResetToken,
  getUserById,
  setPasswordResetToken,
  updateUserPassword,
  updateUserProfile,
  updateUserRefreshToken,
} from "./auth.repository.js";

const generateTokens = async (user) => {
  if (!env.JWT_SECRET || !env.JWT_REFRESH_SECRET) {
    throw new Error("JWT secrets are missing in .env file");
  }

  const accessToken = jwt.sign(
    {
      id: user._id,
      role: user.role,
      email: user.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );

  const refreshToken = jwt.sign(
    {
      id: user._id,
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    }
  );

  await updateUserRefreshToken(user._id, refreshToken);

  return { accessToken, refreshToken };
};

export const registerService = async (payload) => {
  const { name, fullName, email, password, role, phone } = payload;
  const userName = name || fullName;
  const normalizedEmail = String(email).toLowerCase().trim();

  if (!userName || !normalizedEmail || !password) {
    throw new Error("Name, Email and Password are required");
  }

  // Check if user already exists
  const existingUser = await findUserByEmail(normalizedEmail);
  if (existingUser) {
    throw new Error("User already exists with this email");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await createUser({
    name: userName,
    email: normalizedEmail,
    password: hashedPassword,
    phone: phone || "",
    role: role || "user",
  });

  const tokens = await generateTokens(user);

  return { user, token: tokens.accessToken, refreshToken: tokens.refreshToken };
};

export const loginService = async (email, password) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await findUserByEmail(normalizedEmail);

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  const tokens = await generateTokens(user);

  return { user, token: tokens.accessToken, refreshToken: tokens.refreshToken };
};

export const refreshTokenService = async (refreshToken) => {
  if (!refreshToken) {
    throw new Error("Refresh token is required");
  }

  if (!env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is missing in .env file");
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new Error("Invalid refresh token");
  }

  const user = await findUserByRefreshToken(refreshToken);
  if (!user) {
    throw new Error("Refresh token not found");
  }

  const tokens = await generateTokens(user);

  return { token: tokens.accessToken, refreshToken: tokens.refreshToken };
};

export const forgotPasswordService = async (email) => {
  const user = await findUserByEmail(email);
  if (!user) return;

  const token = randomBytes(32).toString("hex");
  const hashedToken = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await setPasswordResetToken(user._id, hashedToken, expiresAt);
  await sendResetPasswordEmail(user.email, token);
};

export const resetPasswordService = async (token, password) => {
  const hashedToken = createHash("sha256").update(token).digest("hex");
  const user = await findUserByPasswordResetToken(hashedToken);
  if (!user) throw new Error("Password reset link is invalid or expired");

  const hashedPassword = await bcrypt.hash(password, 10);
  await updateUserPassword(user._id, hashedPassword);
};

export const changePasswordService = async (
  userId,
  currentPassword,
  newPassword
) => {
  const user = await getUserById(userId);
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    throw new Error("Current password is incorrect");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await updateUserPassword(userId, hashedPassword);
};

export const getProfileService = async (userId) => {
  const user = await getUserById(userId);
  if (!user) throw new Error("User not found");
  return user;
};

export const updateProfileService = async (userId, data) => {
  const user = await updateUserProfile(userId, data);
  if (!user) throw new Error("User not found");
  return user;
};