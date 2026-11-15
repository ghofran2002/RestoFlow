const express = require('express');
const { body, param } = require('express-validator');
const {
  listAvailable,
  listMine,
  accept,
  updateStatus,
  updatePosition,
} = require('../controllers/deliveryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES, DELIVERY_STATUS } = require('../utils/constants');

const router = express.Router();

// All delivery routes are for livreurs
router.use(protect);
router.use(authorize(ROLES.LIVREUR));

// GET /api/deliveries/available
router.get('/available', listAvailable);

// GET /api/deliveries/mine
router.get('/mine', listMine);

// POST /api/deliveries/:id/accept
router.post(
  '/:id/accept',
  [param('id').isMongoId().withMessage('Invalid delivery ID')],
  validate,
  accept
);

// PATCH /api/deliveries/:id/status
router.patch(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid delivery ID'),
    body('status')
      .isIn([DELIVERY_STATUS.PICKED_UP, DELIVERY_STATUS.DELIVERED])
      .withMessage('Status must be picked_up or delivered'),
  ],
  validate,
  updateStatus
);

// PATCH /api/deliveries/:id/position
router.patch(
  '/:id/position',
  [
    param('id').isMongoId().withMessage('Invalid delivery ID'),
    body('lat').isFloat().withMessage('lat must be a number'),
    body('lng').isFloat().withMessage('lng must be a number'),
  ],
  validate,
  updatePosition
);

module.exports = router;