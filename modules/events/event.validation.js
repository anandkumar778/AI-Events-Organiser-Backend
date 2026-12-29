export const createEventValidation = (
  req,
  res,
  next
) => {
  console.log("BODY =>", req.body);

  const title = req.body.title;
  const description = req.body.description;
  const category = req.body.category || "Meetup"; // Default fallback since frontend doesn't send category
  const dateTime = req.body.dateTime || req.body.date || req.body.eventDate;
  const location = req.body.location;
  const capacity = req.body.capacity || req.body.totalSeats;
  const organizer = req.body.organizer || (req.user ? req.user.id : null);
  const ticketPrice = req.body.ticketPrice !== undefined ? req.body.ticketPrice : (req.body.price !== undefined ? req.body.price : 0);

  if (
    !title ||
    !description ||
    !category ||
    !dateTime ||
    !location ||
    !capacity ||
    !organizer
  ) {
    return res.status(400).json({
      success: false,
      message:
        "All required fields must be provided (title, description, category, date/dateTime, location, capacity/totalSeats, organizer)",
    });
  }

  // Update req.body to conform to the Mongoose Schema definition
  req.body.title = title;
  req.body.description = description;
  req.body.category = category;
  req.body.eventDate = new Date(dateTime);
  req.body.location = location;
  req.body.totalSeats = Number(capacity);
  req.body.availableSeats = req.body.availableSeats !== undefined ? Number(req.body.availableSeats) : Number(capacity);
  req.body.ticketPrice = Number(ticketPrice);
  req.body.organizer = organizer;

  next();
};