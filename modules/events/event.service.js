import {
  createEventRepo,
  getAllEventsRepo,
  countEventsRepo,
  getEventByIdRepo,
  updateEventRepo,
  deleteEventRepo,
} from "./event.repository.js";

export const createEventService = async (
  payload
) => {
  return createEventRepo(payload);
};

export const getAllEventsService = async (query = {}) => {
  const filter = {};
  const search = String(query.search || query.q || "").trim();
  const location = String(query.location || "").trim();

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }
  if (location) {
    filter.location = {
      $regex: location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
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
    createdAt: "createdAt",
  }[query.sortBy] || null;
  const sort = sortField
    ? { [sortField]: query.sortOrder === "asc" ? 1 : -1 }
    : undefined;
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

export const getEventByIdService = async (
  id
) => {
  const event =
    await getEventByIdRepo(id);

  if (!event) {
    throw new Error("Event not found");
  }

  return event;
};

export const updateEventService = async (
  id,
  data
) => {
  return updateEventRepo(id, data);
};

export const deleteEventService = async (
  id
) => {
  return deleteEventRepo(id);
};