const express = require('express');
const { body } = require('express-validator');
const {
  createRestaurant,
  listRestaurants,
  getRestaurant,
  updateRestaurant,
  changeStatus,
  updateProfile,
  deleteRestaurant,
} = require('../controllers/restaurantController');
const {
  getWallet,
  creditWallet,
} = require('../controllers/pointController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES, RESTAURANT_STATUS } = require('../utils/constants');

const router = express.Router();

router.use(protect);

// POST /api/restaurants — admin only
router.post(
  '/',
  authorize(ROLES.ADMIN),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('ownerEmail').isEmail().withMessage('Valid owner email required'),
  ],
  validate,
  createRestaurant
);

// 🔥 GET /api/restaurants — admin + owner + client
router.get(
  '/',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN, ROLES.CLIENT),
  listRestaurants
);

// GET /api/restaurants/:id
router.get(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN, ROLES.CLIENT),
  getRestaurant
);

// PATCH /api/restaurants/:id
router.patch(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  updateRestaurant
);

// PATCH /api/restaurants/:id/profile
router.patch(
  '/:id/profile',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  updateProfile
);

// PATCH /api/restaurants/:id/status — admin only
router.patch(
  '/:id/status',
  authorize(ROLES.ADMIN),
  [
    body('status')
      .isIn(Object.values(RESTAURANT_STATUS))
      .withMessage(`Status must be one of: ${Object.values(RESTAURANT_STATUS).join(', ')}`),
  ],
  validate,
  changeStatus
);
// DELETE /api/restaurants/:id — admin only
router.delete(
  '/:id',
  authorize(ROLES.ADMIN),
  deleteRestaurant
);

// GET /api/restaurants/:id/wallet
router.get(
  '/:id/wallet',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  getWallet
);

// POST /api/restaurants/:id/wallet/credit — admin only
router.post(
  '/:id/wallet/credit',
  authorize(ROLES.ADMIN),
  [
    body('amount').isInt({ min: 1 }),
    body('note').optional().isLength({ max: 500 }),
  ],
  validate,
  creditWallet
);

module.exports = router;