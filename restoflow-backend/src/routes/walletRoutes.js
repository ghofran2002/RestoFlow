const express = require('express');
const { body } = require('express-validator');
const {
  createRequest,
  listMyRequests,
  listAllRequests,
  approveRequest,
  rejectRequest,
} = require('../controllers/walletController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

// Restaurant admin
router.post(
  '/requests',
  authorize(ROLES.RESTAURANT_ADMIN),
  [
    body('restaurantId').isMongoId(),
    body('amount').isInt({ min: 1 }).withMessage('Montant invalide'),
  ],
  validate,
  createRequest
);

router.get('/requests/mine', authorize(ROLES.RESTAURANT_ADMIN), listMyRequests);

// Admin
router.get('/requests', authorize(ROLES.ADMIN), listAllRequests);
router.patch('/requests/:id/approve', authorize(ROLES.ADMIN), approveRequest);
router.patch('/requests/:id/reject', authorize(ROLES.ADMIN), rejectRequest);

module.exports = router;