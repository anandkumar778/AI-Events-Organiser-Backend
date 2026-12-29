import bcrypt from "bcryptjs";
import User from "../auth/auth.model.js";

const normalizeUserData = async (userData) => {
  if (!userData.password) {
    throw new Error("Each user object must include a password.");
  }

  return {
    ...userData,
    role: typeof userData.role === "string" ? userData.role.toLowerCase() : "user",
    password: await bcrypt.hash(userData.password, 10),
  };
};

export const createUserService = async (userData) => {
  const normalizedData = await normalizeUserData(userData);
  return await User.create(normalizedData);
};

export const bulkCreateUsersService = async (usersData) => {
  if (!Array.isArray(usersData)) {
    throw new Error("Request body must be an array of user objects.");
  }

  const normalizedUsers = await Promise.all(
    usersData.map((user) => normalizeUserData(user))
  );

  return await User.insertMany(normalizedUsers);
};

export const getAllUsersService =
  async () => {
    return await User.find();
  };

export const getUserByIdService =
  async (id) => {
    return await User.findById(id);
  };

export const updateUserService =
  async (id, data) => {
    return await User.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
      }
    );
  };

export const deleteUserService =
  async (id) => {
    return await User.findByIdAndDelete(
      id
    );
  };