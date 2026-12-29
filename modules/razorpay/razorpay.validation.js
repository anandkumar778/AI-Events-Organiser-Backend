// modules/razorpay/razorpay.validation.js
export const createOrderValidation = (req, res, next) => {
  const { bookingId } = req.body;
  if (!bookingId) {
    return res.status(400).json({
      success: false,
      message: "bookingId is required",
    });
  }
  next();
};

export const verifyPaymentValidation = (req, res, next) => {
  const {
    bookingId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  if (
    !bookingId ||
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature
  ) {
    return res.status(400).json({
      success: false,
      message:
        "bookingId, razorpay_order_id, razorpay_payment_id, and razorpay_signature are required",
    });
  }
  next();
};