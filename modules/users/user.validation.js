export const updateUserValidation = (
  req,
  res,
  next
) => {
  const { name } = req.body;

  if (
    name &&
    name.trim().length < 2
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Name must be at least 2 characters",
    });
  }

  next();
};