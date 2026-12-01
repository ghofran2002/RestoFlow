const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, checkRole ,updateMe} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 characters'),
  ],
  validate,
  register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validate,
  login
);

// GET /api/auth/me (protected)
router.get('/me', protect, getMe);
router.patch('/me', protect, updateMe);

// GET /api/auth/check-role (protected)
router.get('/check-role', protect, checkRole);

module.exports = router;