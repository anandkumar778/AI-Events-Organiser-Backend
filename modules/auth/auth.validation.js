export const validateRegister = (req, res, next) => {
  const { name, fullName, email, password } = req.body || {};
  const userName = name || fullName;
 
  if (!userName || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, Email and Password are required",
    });
  }

  next();
};