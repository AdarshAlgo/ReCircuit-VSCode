import { Notification } from '../models/Notification.js';

export const createNotification = async ({ userId, type, title, message, relatedRequestId = null }) => {
  try {
    return await Notification.create({
      userId,
      type,
      title,
      message,
      relatedRequestId,
    });
  } catch (err) {
    console.error('[NotificationService] Error creating notification:', err.message);
    return null;
  }
};

export const getUserNotifications = async (userId, { limit = 20, unreadOnly = false } = {}) => {
  const query = { userId };
  if (unreadOnly) {
    query.readAt = null;
  }

  const notifications = await Notification.find(query)
    .sort({ createdAt: -1 })
    .limit(limit);

  const unreadCount = await Notification.countDocuments({ userId, readAt: null });

  return { notifications, unreadCount };
};

export const markNotificationAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { readAt: new Date() },
    { new: true }
  );
};

export const markAllNotificationsAsRead = async (userId) => {
  return Notification.updateMany(
    { userId, readAt: null },
    { readAt: new Date() }
  );
};
