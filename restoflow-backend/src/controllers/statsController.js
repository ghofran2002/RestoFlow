const statsService = require('../services/statsService');

// GET /api/stats/dashboard?period=today|week|month|year|all
const getDashboard = async (req, res, next) => {
  try {
    const stats = await statsService.getDashboardStats({
      period: req.query.period || 'all',
    });
    res.status(200).json({ success: true, stats });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/orders-per-day?days=30
const getOrdersPerDay = async (req, res, next) => {
  try {
    const data = await statsService.getOrdersPerDay({
      days: Number(req.query.days) || 30,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/revenue-per-month?months=12
const getRevenuePerMonth = async (req, res, next) => {
  try {
    const data = await statsService.getRevenuePerMonth({
      months: Number(req.query.months) || 12,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/customer-growth?months=12
const getCustomerGrowth = async (req, res, next) => {
  try {
    const data = await statsService.getCustomerGrowth({
      months: Number(req.query.months) || 12,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/top-restaurants
const getTopRestaurants = async (req, res, next) => {
  try {
    const data = await statsService.getTopRestaurants({
      limit: Number(req.query.limit) || 5,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/top-products
const getTopProducts = async (req, res, next) => {
  try {
    const data = await statsService.getTopProducts({
      limit: Number(req.query.limit) || 5,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/deliveries
const getDeliveryStats = async (req, res, next) => {
  try {
    const data = await statsService.getDeliveryStats();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/restaurants/:id
const getRestaurantStats = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantStats(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/restaurants/:id/daily-sales?days=30
const getRestaurantDailySales = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantDailySales(req.params.id, {
      days: Number(req.query.days) || 30,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/restaurants/:id/monthly-sales?months=12
const getRestaurantMonthlySales = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantMonthlySales(req.params.id, {
      months: Number(req.query.months) || 12,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/restaurants/:id/status-breakdown
const getRestaurantStatusBreakdown = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantStatusBreakdown(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/restaurants/:id/clients-count
const getRestaurantClientsCount = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantClientsCount(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
// GET /api/stats/restaurants/:id/clients
const getRestaurantClients = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantClients(req.params.id);
    res.status(200).json({ success: true, clients: data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/restaurants/:id/clients/:clientId
const getRestaurantClientDetails = async (req, res, next) => {
  try {
    const data = await statsService.getRestaurantClientDetails(
      req.params.id,
      req.params.clientId
    );
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
// GET /api/stats/restaurants/:id/export?days=30
const exportRestaurantSalesCSV = async (req, res, next) => {
  try {
    const days = Number(req.query.days) || 30;
    const data = await statsService.getRestaurantDailySales(req.params.id, {
      days,
    });

    // Construire le CSV
    let csv = 'Date,Commandes,Revenus (DT)\n';
    data.forEach((row) => {
      csv += `${row.date},${row.orders},${row.revenue}\n`;
    });

    // Headers pour télécharger le fichier
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="ventes-${new Date().toISOString().slice(0, 10)}.csv"`
    );

    res.send(csv);
  } catch (error) {
    next(error);
  }
};
module.exports = {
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
  // Nouveaux
  getRestaurantClients,
  getRestaurantClientDetails,
  exportRestaurantSalesCSV,
  
};