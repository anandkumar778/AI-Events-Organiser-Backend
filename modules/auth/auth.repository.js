import User from "./auth.model.js";

export const findUserByEmail = async (email) => {
  return User.findOne({ email: String(email).toLowerCase().trim() });
};

export const findUserByRefreshToken = async (refreshToken) => {
  return User.findOne({ refreshToken });
};

export const createUser = async (data) => {
  return User.create(data);
};

export const updateUserRefreshToken = async (userId, refreshToken) => {
  return User.findByIdAndUpdate(userId, { refreshToken }, { new: true });
};

export const getUserById = async (userId) => User.findById(userId);

export const updateUserProfile = async (userId, data) =>
  User.findByIdAndUpdate(userId, data, { new: true, runValidators: true });

export const setPasswordResetToken = async (userId, token, expiresAt) =>
  User.findByIdAndUpdate(
    userId,
    { passwordResetToken: token, passwordResetExpires: expiresAt },
    { new: true }
  );

export const findUserByPasswordResetToken = async (token) =>
  User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  });

export const updateUserPassword = async (userId, password) =>
  User.findByIdAndUpdate(
    userId,
    {
      password,
      refreshToken: null,
      passwordResetToken: null,
      passwordResetExpires: null,
    },
    { new: true }
  );