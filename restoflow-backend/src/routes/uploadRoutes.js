const express = require('express');
const upload = require('../middleware/upload');
const { uploadFile, deleteFile } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

// POST /api/upload — tous les utilisateurs authentifiés
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  upload.single('file'),
  uploadFile
);

// DELETE /api/upload/:filename — admin uniquement
router.delete(
  '/:filename',
  authorize(ROLES.ADMIN),
  deleteFile
);

module.exports = router;