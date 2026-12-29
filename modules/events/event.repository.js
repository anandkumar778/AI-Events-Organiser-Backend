import Event from "./event.model.js";

export const createEventRepo = async (data) => {
  return Event.create(data);
};

export const getAllEventsRepo = async (filter = {}, options = {}) => {
  let query = Event.find(filter).populate("organizer", "name email");

  if (options.sort) query = query.sort(options.sort);
  if (options.skip !== undefined) query = query.skip(options.skip);
  if (options.limit !== undefined) query = query.limit(options.limit);

  return query;
};

export const countEventsRepo = async (filter = {}) =>
  Event.countDocuments(filter);

export const getEventByIdRepo = async (id) => {
  return Event.findById(id).populate(
    "organizer",
    "name email"
  );
};

export const updateEventRepo = async (
  id,
  data
) => {
  return Event.findByIdAndUpdate(
    id,
    data,
    { new: true }
  );
};

export const deleteEventRepo = async (id) => {
  return Event.findByIdAndDelete(id);
};