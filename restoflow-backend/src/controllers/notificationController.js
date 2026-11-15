const notificationService = require('../services/notificationService');

// POST /api/notifications
const sendNotification = async (req, res, next) => {
  try {
    const result = await notificationService.sendNotification({
      ...req.body,
      authorId: req.user._id,
    });
    res.status(201).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/notifications
const listNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.listNotifications({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// GET /api/notifications/recipients
const getRecipients = async (req, res, next) => {
  try {
    const data = await notificationService.getRecipients();
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
};
// GET /api/notifications/mine
const getMyNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getMyNotifications(req.user._id);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/:id/read
const markAsRead = async (req, res, next) => {
  try {
    const notif = await notificationService.markAsRead(
      req.params.id,
      req.user._id
    );
    res.status(200).json({ success: true, notification: notif });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/notifications/read-all
const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user._id);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};
module.exports = { sendNotification, listNotifications, getRecipients, getMyNotifications, markAsRead, markAllAsRead, };