export const createBookingValidation =
  (req, res, next) => {
    const event = req.body.event || req.body.eventId;
    const quantity = req.body.quantity || req.body.ticketCount;

    if (!event || !quantity) {
      return res.status(400).json({
        success: false,
        message:
          "Event and Quantity are required",
      });
    }

    next();
  };