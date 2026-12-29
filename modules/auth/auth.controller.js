import {
  registerService,
  loginService,
  refreshTokenService,
  forgotPasswordService,
  resetPasswordService,
  changePasswordService,
  getProfileService,
  updateProfileService,
} from "./auth.service.js";

const serializeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  location: user.location || "",
  bio: user.bio || "",
  createdAt: user.createdAt,
});

export const register = async (req, res) => {
  try {
    const result = await registerService(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { ...result, user: serializeUser(result.user) },
    });
  } catch (error) {
    const alreadyExists = /already exists/i.test(error.message || "");
    return res.status(alreadyExists ? 409 : 400).json({
      success: false,
      message: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginService(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: { ...result, user: serializeUser(result.user) },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    const result = await refreshTokenService(refreshToken);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: result,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    await forgotPasswordService(req.body.email);
    return res.status(200).json({
      success: true,
      message: "If the account exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Password reset email error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send a reset email right now. Please try again later.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    await resetPasswordService(req.params.token, req.body.password);
    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "A current password and a new password of at least 6 characters are required",
      });
    }

    await changePasswordService(req.user.id, currentPassword, newPassword);
    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await getProfileService(req.user.id);
    return res.status(200).json({
      success: true,
      data: serializeUser(user),
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const data = {};
    if (req.body.fullName !== undefined || req.body.name !== undefined) {
      data.name = req.body.fullName || req.body.name;
    }
    if (req.body.phone !== undefined) data.phone = req.body.phone;
    if (req.body.location !== undefined) data.location = req.body.location;
    if (req.body.bio !== undefined) data.bio = req.body.bio;

    const user = await updateProfileService(req.user.id, data);
    return res.status(200).json({
      success: true,
      data: serializeUser(user),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};