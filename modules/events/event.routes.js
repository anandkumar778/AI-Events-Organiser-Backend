import express from "express";

import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
  searchEvents,
  getEventsByLocation,
} from "./event.controller.js";

import {
  createEventValidation,
} from "./event.validation.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  createEventValidation,
  createEvent
);

router.get("/my-events", authMiddleware, getMyEvents);
router.get("/search", searchEvents);
router.get("/location/:location", getEventsByLocation);
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.put("/:id", authMiddleware, updateEvent);
router.delete("/:id", authMiddleware, deleteEvent);

export default router;