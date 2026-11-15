const express = require('express');
const { body, param } = require('express-validator');
const {
  createOrder,
  listOrders,
  getOrder,
  updateStatus,
  assignLivreur,
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES, ORDER_STATUS } = require('../utils/constants');

const router = express.Router();

// All order routes require authentication
router.use(protect);

// POST /api/orders — client only
router.post(
  '/',
  authorize(ROLES.CLIENT),
  [
    body('restaurantId').isMongoId().withMessage('Valid restaurantId required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item required'),
    body('items.*.productId').isMongoId().withMessage('Valid productId required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be >= 1'),
    body('deliveryAddress.street').trim().notEmpty(),
    body('deliveryAddress.city').trim().notEmpty(),
  ],
  validate,
  createOrder
);

// GET /api/orders — all authenticated roles (filtered by role)
router.get('/', listOrders);

// GET /api/orders/:id
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid order ID')],
  validate,
  getOrder
);

// PATCH /api/orders/:id/status
router.patch(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid order ID'),
    body('status')
      .isIn(Object.values(ORDER_STATUS))
      .withMessage(`Status must be one of: ${Object.values(ORDER_STATUS).join(', ')}`),
  ],
  validate,
  updateStatus
);

// 🆕 PATCH /api/orders/:id/assign-livreur (restaurant_admin ou admin)
router.patch(
  '/:id/assign-livreur',
  authorize(ROLES.RESTAURANT_ADMIN, ROLES.ADMIN),
  [
    param('id').isMongoId().withMessage('Invalid order ID'),
    body('livreurId').isMongoId().withMessage('Valid livreurId required'),
  ],
  validate,
  assignLivreur
);

module.exports = router;