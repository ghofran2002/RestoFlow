const Category = require('../models/Category');
const Product = require('../models/Product');
const Restaurant = require('../models/Restaurant');
const { ROLES } = require('../utils/constants');

// ─── Helpers ─────────────────────────────────────────────────────

/**
 * Verify requester can modify this restaurant's menu.
 * Admin → always. restaurant_admin → only own.
 */
const assertCanModifyMenu = async (restaurantId, requester) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const err = new Error('Restaurant not found');
    err.statusCode = 404;
    throw err;
  }

  if (
    requester.role === ROLES.RESTAURANT_ADMIN &&
    restaurant.ownerId.toString() !== requester._id.toString()
  ) {
    const err = new Error('You can only manage your own restaurant menu');
    err.statusCode = 403;
    throw err;
  }

  return restaurant;
};

// ─── Categories ──────────────────────────────────────────────────

const createCategory = async ({ restaurantId, name, order }, requester) => {
  await assertCanModifyMenu(restaurantId, requester);

  const existing = await Category.findOne({ restaurantId, name });
  if (existing) {
    const err = new Error('A category with this name already exists');
    err.statusCode = 400;
    throw err;
  }

  return Category.create({ restaurantId, name, order: order || 0 });
};

const listCategories = async (restaurantId) => {
  return Category.find({ restaurantId, isActive: true }).sort({ order: 1, name: 1 });
};

const updateCategory = async (categoryId, updates, requester) => {
  const category = await Category.findById(categoryId);
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }

  await assertCanModifyMenu(category.restaurantId, requester);

  const allowed = ['name', 'order', 'isActive'];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) {
      category[field] = updates[field];
    }
  });

  return category.save();
};

const deleteCategory = async (categoryId, requester) => {
  const category = await Category.findById(categoryId);
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }

  await assertCanModifyMenu(category.restaurantId, requester);

  // Check if products exist under this category
  const productsCount = await Product.countDocuments({ categoryId });
  if (productsCount > 0) {
    const err = new Error(
      `Cannot delete category: ${productsCount} product(s) still attached. Delete or move them first.`
    );
    err.statusCode = 400;
    throw err;
  }

  await category.deleteOne();
  return { message: 'Category deleted' };
};

// ─── Products ────────────────────────────────────────────────────

const createProduct = async (data, requester) => {
  const { restaurantId, categoryId, name, description, price, image, isAvailable } = data;

  await assertCanModifyMenu(restaurantId, requester);

  // Category must exist and belong to the same restaurant
  const category = await Category.findById(categoryId);
  if (!category || category.restaurantId.toString() !== restaurantId.toString()) {
    const err = new Error('Category not found for this restaurant');
    err.statusCode = 400;
    throw err;
  }

  return Product.create({
    restaurantId,
    categoryId,
    name,
    description,
    price,
    image,
    isAvailable: isAvailable !== undefined ? isAvailable : true,
  });
};

const listProducts = async ({ restaurantId, categoryId, search, availableOnly }) => {
  const query = { restaurantId };

  if (categoryId) query.categoryId = categoryId;
  if (availableOnly) query.isAvailable = true;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  return Product.find(query)
    .populate('categoryId', 'name order')
    .sort({ createdAt: -1 });
};

const updateProduct = async (productId, updates, requester) => {
  const product = await Product.findById(productId);
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }

  await assertCanModifyMenu(product.restaurantId, requester);

  // If categoryId is changed, validate new one belongs to same restaurant
  if (updates.categoryId) {
    const newCat = await Category.findById(updates.categoryId);
    if (!newCat || newCat.restaurantId.toString() !== product.restaurantId.toString()) {
      const err = new Error('New category does not belong to this restaurant');
      err.statusCode = 400;
      throw err;
    }
  }

  const allowed = ['categoryId', 'name', 'description', 'price', 'image', 'isAvailable'];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) {
      product[field] = updates[field];
    }
  });

  return product.save();
};

const deleteProduct = async (productId, requester) => {
  const product = await Product.findById(productId);
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }

  await assertCanModifyMenu(product.restaurantId, requester);

  await product.deleteOne();
  return { message: 'Product deleted' };
};

const toggleAvailability = async (productId, isAvailable, requester) => {
  const product = await Product.findById(productId);
  if (!product) {
    const err = new Error('Product not found');
    err.statusCode = 404;
    throw err;
  }

  await assertCanModifyMenu(product.restaurantId, requester);

  product.isAvailable = isAvailable;
  return product.save();
};

module.exports = {
  // Categories
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
  // Products
  createProduct,
  listProducts,
  updateProduct,
  deleteProduct,
  toggleAvailability,
};