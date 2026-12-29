import express from "express";
import {
  register,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
} from "./auth.controller.js";

import { validateRegister } from "./auth.validation.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
  "/register",
  validateRegister,
  register
);

router.post(
  "/login",
  login
);

router.post(
  "/refresh-token",
  refreshToken
);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/change-password", authMiddleware, changePassword);
router.get("/me", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);

export default router;