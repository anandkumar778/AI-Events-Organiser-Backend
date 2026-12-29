import {
  createEventService,
  getAllEventsService,
  getEventByIdService,
  updateEventService,
  deleteEventService,
} from "./event.service.js";

export const createEvent = async (
  req,
  res
) => {
  try {
    const event =
      await createEventService(
        { ...req.body, organizer: req.user.id }
      );

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllEvents = async (
  req,
  res
) => {
  try {
    const events =
      await getAllEventsService(req.query);

    res.status(200).json({
      success: true,
      data: events.events,
      total: events.total,
      page: events.page,
      limit: events.limit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyEvents = async (req, res) => {
  try {
    const events = await getAllEventsService({
      ...req.query,
      organizer: req.user.id,
    });
    res.status(200).json({
      success: true,
      data: events.events,
      total: events.total,
      page: events.page,
      limit: events.limit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const searchEvents = async (req, res) => {
  try {
    const events = await getAllEventsService({ ...req.query, search: req.query.q });
    res.status(200).json({
      success: true,
      data: events.events,
      total: events.total,
      page: events.page,
      limit: events.limit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEventsByLocation = async (req, res) => {
  try {
    const events = await getAllEventsService({
      ...req.query,
      location: req.params.location,
    });
    res.status(200).json({
      success: true,
      data: events.events,
      total: events.total,
      page: events.page,
      limit: events.limit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEventById = async (
  req,
  res
) => {
  try {
    const event =
      await getEventByIdService(
        req.params.id
      );

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateEvent = async (
  req,
  res
) => {
  try {
    const updateData = { ...req.body };
    
    if (updateData.date || updateData.dateTime || updateData.eventDate) {
      updateData.eventDate = new Date(updateData.date || updateData.dateTime || updateData.eventDate);
    }
    if (updateData.capacity || updateData.totalSeats) {
      updateData.totalSeats = Number(updateData.capacity || updateData.totalSeats);
    }
    if (updateData.availableSeats !== undefined) {
      updateData.availableSeats = Number(updateData.availableSeats);
    }
    if (updateData.price !== undefined || updateData.ticketPrice !== undefined) {
      updateData.ticketPrice = Number(updateData.price !== undefined ? updateData.price : updateData.ticketPrice);
    }

    const event =
      await updateEventService(
        req.params.id,
        updateData
      );

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteEvent = async (
  req,
  res
) => {
  try {
    await deleteEventService(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Event deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};