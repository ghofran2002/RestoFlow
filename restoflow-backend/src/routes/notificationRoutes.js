const express = require('express');
const { body } = require('express-validator');
const {
  sendNotification,
  listNotifications,
  getRecipients,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

// Routes accessibles à tous les utilisateurs connectés
router.get('/mine', getMyNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

// Routes admin uniquement
router.get('/', authorize(ROLES.ADMIN), listNotifications);
router.get('/recipients', authorize(ROLES.ADMIN), getRecipients);
router.post(
  '/',
  authorize(ROLES.ADMIN),
  [
    body('title').trim().notEmpty().withMessage('Titre requis'),
    body('message').trim().notEmpty().withMessage('Message requis'),
    body('recipientRole')
      .isIn(['all', 'client', 'restaurant_admin', 'livreur'])
      .withMessage('Rôle invalide'),
  ],
  validate,
  sendNotification
);

module.exports = router;