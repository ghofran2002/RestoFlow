const express = require('express');
const {
  getSettings,
  updateCommission,
} = require('../controllers/platformSettingController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.ADMIN));
router.get('/', getSettings);
router.get('/commission', getSettings);
router.patch('/commission', updateCommission);

module.exports = router;
