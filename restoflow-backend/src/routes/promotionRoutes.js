const express = require('express');
const { body } = require('express-validator');
const {
  createPromotion,
  listPromotions,
  updatePromotion,
  deletePromotion,
} = require('../controllers/promotionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN));

// GET /api/restaurants/:restaurantId/promotions
router.get('/restaurants/:restaurantId/promotions', listPromotions);

// POST /api/restaurants/:restaurantId/promotions
router.post(
  '/restaurants/:restaurantId/promotions',
  [
    body('name').trim().notEmpty(),
    body('code').trim().notEmpty(),
    body('discountPercent').isInt({ min: 1, max: 100 }),
    body('startDate').isISO8601(),
    body('endDate').isISO8601(),
  ],
  validate,
  createPromotion
);

// PATCH /api/promotions/:promotionId
router.patch('/promotions/:promotionId', updatePromotion);

// DELETE /api/promotions/:promotionId
router.delete('/promotions/:promotionId', deletePromotion);

module.exports = router;