import {
  createNotificationService,
  getUserNotificationsService,
  markAsReadService,
  deleteNotificationService,
} from "./notification.service.js";

export const createNotification =
  async (req, res) => {
    try {
      const notification =
        await createNotificationService(
          req.body
        );

      res.status(201).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getUserNotifications =
  async (req, res) => {
    try {
      const notifications =
        await getUserNotificationsService(
          req.params.userId
        );

      res.status(200).json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const markAsRead =
  async (req, res) => {
    try {
      const notification =
        await markAsReadService(
          req.params.id
        );

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

export const deleteNotification =
  async (req, res) => {
    try {
      await deleteNotificationService(
        req.params.id
      );

      res.status(200).json({
        success: true,
        message:
          "Notification deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };