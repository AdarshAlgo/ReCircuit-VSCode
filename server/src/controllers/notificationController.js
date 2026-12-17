import * as notificationService from '../services/notificationService.js';
import { NotFoundError } from '../utils/errors.js';

export const getNotifications = async (req, res, next) => {
  try {
    const { limit, unreadOnly } = req.query;
    const result = await notificationService.getUserNotifications(req.user._id, {
      limit: limit ? parseInt(limit, 10) : 20,
      unreadOnly: unreadOnly === 'true',
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markNotificationAsRead(req.params.id, req.user._id);
    if (!notification) {
      throw new NotFoundError('Notification not found or access denied');
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: { notification },
    });
  } catch (err) {
    next(err);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllNotificationsAsRead(req.user._id);

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (err) {
    next(err);
  }
};
