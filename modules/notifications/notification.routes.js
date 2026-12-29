import express from "express";

import {
  createNotification,
  getUserNotifications,
  markAsRead,
  deleteNotification,
} from "./notification.controller.js";

const router = express.Router();

router.post(
  "/",
  createNotification
);

router.get(
  "/user/:userId",
  getUserNotifications
);

router.patch(
  "/read/:id",
  markAsRead
);

router.delete(
  "/:id",
  deleteNotification
);

export default router;