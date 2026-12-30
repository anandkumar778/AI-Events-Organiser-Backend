import {
  createEventService,
  getAllEventsService,
  getEventByIdService,
  updateEventService,
  deleteEventService,
} from "./event.service.js";

export const createEvent = async (req, res) => {
  try {
    const event = await createEventService({
      ...req.body,
      organizer: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to create event",
    });
  }
};

export const getAllEvents = async (req, res) => {
  try {
    const events = await getAllEventsService(req.query);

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
      message: error.message || "Failed to fetch events",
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
      message: error.message || "Failed to fetch your events",
    });
  }
};

export const searchEvents = async (req, res) => {
  try {
    const events = await getAllEventsService({
      ...req.query,
      search: req.query.q || req.query.search,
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
      message: error.message || "Failed to search events",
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
      message: error.message || "Failed to fetch events by location",
    });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await getEventByIdService(req.params.id);

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    res.status(error.statusCode || 404).json({
      success: false,
      message: error.message || "Event not found",
    });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await updateEventService(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update event",
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    await deleteEventService(req.params.id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to delete event",
    });
  }
};
