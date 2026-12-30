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
  updateEventValidation,
  validateEventId,
} from "./event.validation.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";

const router = express.Router();

const optionalImageUpload = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    return upload.single("image")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "Image upload failed",
        });
      }
      next();
    });
  }
  next();
};

// Public read endpoints
router.get("/search", searchEvents);
router.get("/location/:location", getEventsByLocation);
router.get("/", getAllEvents);

// Authenticated user/admin endpoints
router.get("/my-events", authMiddleware, getMyEvents);
router.get("/:id", validateEventId, getEventById);

// Protected admin/organizer management endpoints
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "organizer"),
  optionalImageUpload,
  createEventValidation,
  createEvent
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "organizer"),
  validateEventId,
  optionalImageUpload,
  updateEventValidation,
  updateEvent
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "organizer"),
  validateEventId,
  optionalImageUpload,
  updateEventValidation,
  updateEvent
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "organizer"),
  validateEventId,
  deleteEvent
);

export default router;
