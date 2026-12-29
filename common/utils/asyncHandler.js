export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => {
    if (typeof next === "function") {
      next(err);
    } else if (res && typeof res.status === "function") {
      res.status(500).json({ success: false, message: err.message });
    }
  });
};
