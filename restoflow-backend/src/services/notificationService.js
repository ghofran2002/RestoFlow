const Notification = require('../models/Notification');
const User = require('../models/User');
const mongoose = require('mongoose');
const { ROLES } = require('../utils/constants');

// Envoyer une notification
const sendNotification = async ({ recipientRole, recipientId, title, message, authorId }) => {
  if (!title || !message) {
    const err = new Error('Le titre et le message sont requis');
    err.statusCode = 400;
    throw err;
  }

  if (recipientRole === 'all') {
    // Envoyer à TOUS les utilisateurs
    const users = await User.find({ isActive: true }).select('_id role');
    const batchId = new mongoose.Types.ObjectId();
    const notifications = users.map((u) => ({
      recipientId: u._id,
      recipientRole,
      batchId,
      title,
      message,
      authorId,
    }));
    await Notification.insertMany(notifications);
    return { count: notifications.length };
  }

  if (recipientId) {
    // Destinataire spécifique
    const user = await User.findById(recipientId);
    if (!user) {
      const err = new Error('Destinataire introuvable');
      err.statusCode = 404;
      throw err;
    }
    await Notification.create({
      recipientId,
      recipientRole: user.role,
      title,
      message,
      authorId,
    });
    return { count: 1 };
  }

  // Tous les utilisateurs d'un rôle spécifique
  const users = await User.find({ role: recipientRole, isActive: true }).select('_id');
  const batchId = new mongoose.Types.ObjectId();
  const notifications = users.map((u) => ({
    recipientId: u._id,
    recipientRole,
    batchId,
    title,
    message,
    authorId,
  }));
  await Notification.insertMany(notifications);
  return { count: notifications.length };
};

// Historique des notifications envoyées (admin)
const listNotifications = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (Number(page) - 1) * Number(limit);

  const [groups, countResult] = await Promise.all([
    Notification.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: { $ifNull: ['$batchId', '$_id'] },
          notification: { $first: '$$ROOT' },
        },
      },
      { $sort: { 'notification.createdAt': -1 } },
      { $skip: skip },
      { $limit: Number(limit) },
    ]),
    Notification.aggregate([
      { $group: { _id: { $ifNull: ['$batchId', '$_id'] } } },
      { $count: 'total' },
    ]),
  ]);
  const notificationIds = groups.map(({ notification }) => notification._id);
  const populatedNotifications = await Notification.find({ _id: { $in: notificationIds } })
    .populate('authorId', 'name email')
    .populate('recipientId', 'name email role');
  const notificationsById = new Map(
    populatedNotifications.map((notification) => [notification.id, notification])
  );
  const items = groups
    .map(({ notification }) => notificationsById.get(String(notification._id)))
    .filter(Boolean);
  const total = countResult[0]?.total || 0;

  return {
    items,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    },
  };
};

// Liste des destinataires disponibles (pour le dropdown)
const getRecipients = async () => {
  const [clients, restaurants, livreurs] = await Promise.all([
    User.find({ role: ROLES.CLIENT, isActive: true }).select('name email role'),
    User.find({ role: ROLES.RESTAURANT_ADMIN, isActive: true }).select('name email role'),
    User.find({ role: ROLES.LIVREUR, isActive: true }).select('name email role'),
  ]);

  return {
    clients,
    restaurants,
    livreurs,
  };
};

// Récupérer les notifications de l'utilisateur connecté
const getMyNotifications = async (userId, { limit = 30 } = {}) => {
  const notifications = await Notification.find({ recipientId: userId })
    .sort({ createdAt: -1 })
    .limit(limit);

  const unreadCount = await Notification.countDocuments({
    recipientId: userId,
    isRead: false,
  });

  return { notifications, unreadCount };
};

// Marquer comme lue
const markAsRead = async (notificationId, userId) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notif) {
    const err = new Error('Notification introuvable');
    err.statusCode = 404;
    throw err;
  }

  return notif;
};

// Tout marquer comme lu
const markAllAsRead = async (userId) => {
  await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};
module.exports = { sendNotification, listNotifications, getRecipients,  getMyNotifications, markAsRead, markAllAsRead, };