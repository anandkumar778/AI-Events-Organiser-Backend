import User from "../auth/auth.model.js";

const normalizeUser = (userData) => {
  return {
    ...userData,
    role: typeof userData.role === "string" ? userData.role.toLowerCase() : "user",
  };
};

export const bulkCreateUsersService = async (usersData) => {
  if (!Array.isArray(usersData)) {
    throw new Error("Request body must be an array of user objects.");
  }

  const normalizedUsers = usersData.map((user) => {
    if (!user.password) {
      throw new Error("Each user object must include a password.");
    }
    return normalizeUser(user);
  });

  return await User.insertMany(normalizedUsers);
};
