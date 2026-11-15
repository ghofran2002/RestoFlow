const express = require('express');
const { body, param } = require('express-validator');
const {
  createCategory, listCategories, updateCategory, deleteCategory,
  createProduct, listProducts, updateProduct, deleteProduct, toggleAvailability,
} = require('../controllers/menuController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');

const router = express.Router({ mergeParams: true });

// 🔓 Routes PUBLIC (pas de protect)
router.get('/:restaurantId/categories', listCategories);
router.get('/:restaurantId/products', listProducts);

// 🔒 Routes protégées (protect + authorize sur CHAQUE route)

// Catégories
router.post(
  '/:restaurantId/categories',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  validate,
  createCategory
);

router.patch(
  '/:restaurantId/categories/:categoryId',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [param('categoryId').isMongoId()],
  validate,
  updateCategory
);

router.delete(
  '/:restaurantId/categories/:categoryId',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [param('categoryId').isMongoId()],
  validate,
  deleteCategory
);

// Produits
router.post(
  '/:restaurantId/products',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [
    body('categoryId').isMongoId(),
    body('name').trim().notEmpty(),
    body('price').isFloat({ min: 0 }),
  ],
  validate,
  createProduct
);

router.patch(
  '/:restaurantId/products/:productId',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [param('productId').isMongoId()],
  validate,
  updateProduct
);

router.delete(
  '/:restaurantId/products/:productId',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [param('productId').isMongoId()],
  validate,
  deleteProduct
);

router.patch(
  '/:restaurantId/products/:productId/availability',
  protect,
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  [
    param('productId').isMongoId(),
    body('isAvailable').isBoolean(),
  ],
  validate,
  toggleAvailability
);

module.exports = router;