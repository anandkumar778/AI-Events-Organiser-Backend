import Notification from "./notification.model.js";

export const createNotificationRepo =
  async (data) => {
    return Notification.create(data);
  };

export const getUserNotificationsRepo =
  async (userId) => {
    return Notification.find({
      user: userId,
    }).sort({
      createdAt: -1,
    });
  };

export const markAsReadRepo =
  async (id) => {
    return Notification.findByIdAndUpdate(
      id,
      {
        isRead: true,
      },
      {
        new: true,
      }
    );
  };

export const deleteNotificationRepo =
  async (id) => {
    return Notification.findByIdAndDelete(id);
  };