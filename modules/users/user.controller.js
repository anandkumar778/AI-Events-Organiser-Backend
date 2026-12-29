import {
  createUserService,
  bulkCreateUsersService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
} from "./user.service.js";

export const createUser = async (req, res) => {
  try {
    const body = req.body;
    const user = Array.isArray(body)
      ? await bulkCreateUsersService(body)
      : await createUserService(body);

    res.status(201).json({
      success: true,
      message: Array.isArray(body)
        ? "Users created successfully"
        : "User created successfully",
      data: user,
    });
  } catch (error) {
    const statusCode =
      error.message.includes("required") ||
      error.message.includes("invalid enum") ||
      error.message.includes("array")
        ? 400
        : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await getAllUsersService();

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await getUserByIdService(
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await updateUserService(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await deleteUserService(req.params.id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};