const express = require('express');
const { listPayments, getPaymentStats } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.ADMIN));

router.get('/', listPayments);
router.get('/stats', getPaymentStats);

module.exports = router;