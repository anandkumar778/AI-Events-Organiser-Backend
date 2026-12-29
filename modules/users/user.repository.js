import User from "./user.model.js";

export const getAllUsersRepo = async () => {
  return User.find().select("name email role");
};

export const getUserByIdRepo = async (id) => {
  return User.findById(id).select("name email role");
};

export const updateUserRepo = async (id, data) => {
  return User.findByIdAndUpdate(id, data, {
    new: true,
  });
};

export const deleteUserRepo = async (id) => {
  return User.findByIdAndDelete(id);
};