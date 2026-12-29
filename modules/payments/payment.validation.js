export const createPaymentValidation =
  (req, res, next) => {
    const {
      user,
      booking,
      amount,
    } = req.body;

    if (
      !user ||
      !booking ||
      !amount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "User, Booking and Amount are required",
      });
    }

    next();
  };