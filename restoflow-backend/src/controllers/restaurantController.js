const restaurantService = require('../services/restaurantService');

// POST /api/restaurants  (admin only)
const createRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.createRestaurant(
      req.body,
      req.user._id
    );
    res.status(201).json({ success: true, restaurant });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/restaurants  (admin sees all; restaurant_admin sees own)
const listRestaurants = async (req, res, next) => {
  try {
    const { search, status, page, limit } = req.query;

    const result = await restaurantService.listRestaurants({
      search,
      status,
      page: Number(page) || 1,
      limit: Number(limit) || 20,
      requester: req.user,  // 🔥 THIS LINE IS THE FIX
    });

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// GET /api/restaurants/:id
const getRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.getRestaurantById(req.params.id);
    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/restaurants/:id
const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.updateRestaurant(
      req.params.id,
      req.body,
      req.user
    );
    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/restaurants/:id/status  (admin only)
const changeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const restaurant = await restaurantService.changeStatus(
      req.params.id,
      status
    );
    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
// PATCH /api/restaurants/:id/profile
const updateProfile = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.updateProfile(
      req.params.id,
      req.body,
      req.user
    );
    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
// DELETE /api/restaurants/:id
const deleteRestaurant = async (req, res, next) => {
  try {
    const stats = await restaurantService.deleteRestaurant(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Restaurant supprimé avec succès',
      stats,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = {
  createRestaurant,
  listRestaurants,
  getRestaurant,
  updateRestaurant,
  changeStatus,
  updateProfile,
  deleteRestaurant,  // 🔥
};