const express = require('express');
const {
  getDashboard,
  getOrdersPerDay,
  getRevenuePerMonth,
  getCustomerGrowth,
  getTopRestaurants,
  getTopProducts,
  getDeliveryStats,
  getRestaurantStats,
  getRestaurantDailySales,
  getRestaurantMonthlySales,
  getRestaurantStatusBreakdown,
  getRestaurantClientsCount,
  getRestaurantClients,
  getRestaurantClientDetails,
  exportRestaurantSalesCSV,
} = require('../controllers/statsController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN));

// Routes admin (globales)
router.get('/dashboard', getDashboard);
router.get('/orders-per-day', getOrdersPerDay);
router.get('/revenue-per-month', getRevenuePerMonth);
router.get('/customer-growth', getCustomerGrowth);
router.get('/top-restaurants', getTopRestaurants);
router.get('/top-products', getTopProducts);
router.get('/deliveries', getDeliveryStats);

// Routes spécifiques restaurant
router.get('/restaurants/:id', getRestaurantStats);
router.get('/restaurants/:id/daily-sales', getRestaurantDailySales);
router.get('/restaurants/:id/monthly-sales', getRestaurantMonthlySales);
router.get('/restaurants/:id/status-breakdown', getRestaurantStatusBreakdown);
router.get('/restaurants/:id/clients-count', getRestaurantClientsCount);
router.get('/restaurants/:id/clients', getRestaurantClients);
router.get('/restaurants/:id/clients/:clientId', getRestaurantClientDetails);
router.get('/restaurants/:id/export', exportRestaurantSalesCSV);

module.exports = router;