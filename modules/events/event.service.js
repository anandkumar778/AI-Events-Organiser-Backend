import {
  createEventRepo,
  getAllEventsRepo,
  countEventsRepo,
  getEventByIdRepo,
  updateEventRepo,
  deleteEventRepo,
} from "./event.repository.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createEventService = async (payload) => {
  return createEventRepo(payload);
};

export const getAllEventsService = async (query = {}) => {
  const filter = {};
  const search = String(query.search || query.q || "").trim();
  const location = String(query.location || "").trim();
  const city = String(query.city || "").trim();
  const category = String(query.category || "").trim();
  const status = String(query.status || "").trim().toLowerCase();

  if (search) {
    const escapedSearch = escapeRegex(search);
    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
      { venue: { $regex: escapedSearch, $options: "i" } },
      { city: { $regex: escapedSearch, $options: "i" } },
      { location: { $regex: escapedSearch, $options: "i" } },
      { category: { $regex: escapedSearch, $options: "i" } },
    ];
  }
  if (location) {
    filter.location = {
      $regex: escapeRegex(location),
      $options: "i",
    };
  }
  if (city) {
    const escapedCity = escapeRegex(city);
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { city: { $regex: escapedCity, $options: "i" } },
          { location: { $regex: escapedCity, $options: "i" } },
        ],
      },
    ];
  }
  if (category && category.toLowerCase() !== "all") {
    filter.category = { $regex: `^${escapeRegex(category)}$`, $options: "i" };
  }
  if (status && status !== "all") {
    filter.status = status;
  }
  if (query.organizer) filter.organizer = query.organizer;

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limitValue = Number.parseInt(query.limit, 10);
  const limit = Number.isFinite(limitValue)
    ? Math.min(100, Math.max(1, limitValue))
    : undefined;
  const sortField = {
    date: "eventDate",
    price: "ticketPrice",
    budget: "budget",
    guests: "guestCount",
    createdAt: "createdAt",
  }[query.sortBy] || "eventDate";
  const sort = { [sortField]: query.sortOrder === "desc" ? -1 : 1 };
  const options = {
    sort,
    ...(limit ? { skip: (page - 1) * limit, limit } : {}),
  };

  const [events, total] = await Promise.all([
    getAllEventsRepo(filter, options),
    countEventsRepo(filter),
  ]);

  return { events, total, page, limit };
};

export const getEventByIdService = async (id) => {
  const event = await getEventByIdRepo(id);
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  return event;
};

export const updateEventService = async (id, data) => {
  const event = await updateEventRepo(id, data);
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  return event;
};

export const deleteEventService = async (id) => {
  const event = await deleteEventRepo(id);
  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }
  return event;
};
