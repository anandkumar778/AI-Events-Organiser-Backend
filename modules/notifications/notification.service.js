import {
  createNotificationRepo,
  getUserNotificationsRepo,
  markAsReadRepo,
  deleteNotificationRepo,
} from "./notification.repository.js";

export const createNotificationService =
  async (payload) => {
    return createNotificationRepo(payload);
  };

export const getUserNotificationsService =
  async (userId) => {
    return getUserNotificationsRepo(
      userId
    );
  };

export const markAsReadService =
  async (id) => {
    const notification =
      await markAsReadRepo(id);

    if (!notification) {
      throw new Error(
        "Notification not found"
      );
    }

    return notification;
  };

export const deleteNotificationService =
  async (id) => {
    return deleteNotificationRepo(id);
  };