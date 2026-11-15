const menuService = require('../services/menuService');

// ─── Categories ──────────────────────────────────────────────────

// POST /api/restaurants/:restaurantId/categories
const createCategory = async (req, res, next) => {
  try {
    const category = await menuService.createCategory(
      {
        restaurantId: req.params.restaurantId,
        name: req.body.name,
        order: req.body.order,
      },
      req.user
    );
    res.status(201).json({ success: true, category });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/restaurants/:restaurantId/categories
const listCategories = async (req, res, next) => {
  try {
    const categories = await menuService.listCategories(req.params.restaurantId);
    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/restaurants/:restaurantId/categories/:categoryId
const updateCategory = async (req, res, next) => {
  try {
    const category = await menuService.updateCategory(
      req.params.categoryId,
      req.body,
      req.user
    );
    res.status(200).json({ success: true, category });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// DELETE /api/restaurants/:restaurantId/categories/:categoryId
const deleteCategory = async (req, res, next) => {
  try {
    const result = await menuService.deleteCategory(
      req.params.categoryId,
      req.user
    );
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// ─── Products ────────────────────────────────────────────────────

// POST /api/restaurants/:restaurantId/products
const createProduct = async (req, res, next) => {
  try {
    const product = await menuService.createProduct(
      {
        restaurantId: req.params.restaurantId,
        categoryId: req.body.categoryId,
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        image: req.body.image,
        isAvailable: req.body.isAvailable,
      },
      req.user
    );
    res.status(201).json({ success: true, product });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/restaurants/:restaurantId/products
const listProducts = async (req, res, next) => {
  try {
    const products = await menuService.listProducts({
      restaurantId: req.params.restaurantId,
      categoryId: req.query.categoryId,
      search: req.query.search,
      availableOnly: req.query.available === 'true',
    });
    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/restaurants/:restaurantId/products/:productId
const updateProduct = async (req, res, next) => {
  try {
    const product = await menuService.updateProduct(
      req.params.productId,
      req.body,
      req.user
    );
    res.status(200).json({ success: true, product });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// DELETE /api/restaurants/:restaurantId/products/:productId
const deleteProduct = async (req, res, next) => {
  try {
    const result = await menuService.deleteProduct(req.params.productId, req.user);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/restaurants/:restaurantId/products/:productId/availability
const toggleAvailability = async (req, res, next) => {
  try {
    const product = await menuService.toggleAvailability(
      req.params.productId,
      req.body.isAvailable,
      req.user
    );
    res.status(200).json({ success: true, product });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
  createProduct,
  listProducts,
  updateProduct,
  deleteProduct,
  toggleAvailability,
};