const mongoose = require('mongoose');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const Delivery = require('../models/Delivery');
const Product = require('../models/Product');
const { ROLES, ORDER_STATUS } = require('../utils/constants');
const platformSettingService = require('./platformSettingService');

// ─── Helpers de dates ────────────────────────────────────────────
const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const startOfWeek = (date = new Date()) => {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // lundi
  return new Date(d.setDate(diff));
};

const startOfMonth = (date = new Date()) => {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

const startOfYear = (date = new Date()) => {
  const d = new Date(date);
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getPeriodStart = (period) => {
  switch (period) {
    case 'today': return startOfDay();
    case 'week': return startOfWeek();
    case 'month': return startOfMonth();
    case 'year': return startOfYear();
    default: return null;
  }
};

const getCommissionTotal = async (match, commissionRate) => {
  const result = await Order.aggregate([
    { $match: match },
    {
      $project: {
        effectiveCommission: {
          $ifNull: [
            '$commissionAmount',
            { $multiply: ['$totalAmount', commissionRate / 100] },
          ],
        },
      },
    },
    { $group: { _id: null, total: { $sum: '$effectiveCommission' } } },
  ]);
  return Number((result[0]?.total || 0).toFixed(2));
};

// ─── KPIs globaux pour le Dashboard ──────────────────────────────
const getDashboardStats = async ({ period = 'all' } = {}) => {
  const periodStart = getPeriodStart(period);
  const orderMatch = periodStart ? { createdAt: { $gte: periodStart } } : {};

  // Comptes utilisateurs
  const [totalClients, totalLivreurs, totalRestaurants, activeRestaurants] =
    await Promise.all([
      User.countDocuments({ role: ROLES.CLIENT }),
      User.countDocuments({ role: ROLES.LIVREUR }),
      Restaurant.countDocuments(),
      Restaurant.countDocuments({ status: 'active' }),
    ]);

  // Commandes
  const [totalOrders, todayOrders, pendingOrders] = await Promise.all([
    Order.countDocuments(orderMatch),
    Order.countDocuments({ createdAt: { $gte: startOfDay() } }),
    Order.countDocuments({ status: ORDER_STATUS.PENDING }),
  ]);

  // Revenus (commandes livrées uniquement)
  const revenueAgg = await Order.aggregate([
    { $match: { ...orderMatch, status: ORDER_STATUS.DELIVERED } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  const totalRevenue = revenueAgg[0]?.total || 0;

  const todayRevenueAgg = await Order.aggregate([
    {
      $match: {
        status: ORDER_STATUS.DELIVERED,
        createdAt: { $gte: startOfDay() },
      },
    },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  const todayRevenue = todayRevenueAgg[0]?.total || 0;

  const monthRevenueAgg = await Order.aggregate([
    {
      $match: {
        status: ORDER_STATUS.DELIVERED,
        createdAt: { $gte: startOfMonth() },
      },
    },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  const monthRevenue = monthRevenueAgg[0]?.total || 0;

  const yearRevenueAgg = await Order.aggregate([
    {
      $match: {
        status: ORDER_STATUS.DELIVERED,
        createdAt: { $gte: startOfYear() },
      },
    },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  const yearRevenue = yearRevenueAgg[0]?.total || 0;

  const { commissionRate } = await platformSettingService.getCommissionSetting();
  const commissionTotal = await getCommissionTotal(
    { ...orderMatch, status: ORDER_STATUS.DELIVERED },
    commissionRate
  );
  const todayCommission = await getCommissionTotal(
    { status: ORDER_STATUS.DELIVERED, createdAt: { $gte: startOfDay() } },
    commissionRate
  );
  const monthCommission = await getCommissionTotal(
    { status: ORDER_STATUS.DELIVERED, createdAt: { $gte: startOfMonth() } },
    commissionRate
  );
  const yearCommission = await getCommissionTotal(
    { status: ORDER_STATUS.DELIVERED, createdAt: { $gte: startOfYear() } },
    commissionRate
  );

  return {
    totalClients,
    totalLivreurs,
    totalRestaurants,
    activeRestaurants,
    totalOrders,
    todayOrders,
    pendingOrders,
    totalRevenue,
    todayRevenue,
    monthRevenue,
    yearRevenue,
    commissionRate,
    commissionTotal,
    todayCommission,
    monthCommission,
    yearCommission,
  };
};

// ─── Évolution des commandes par jour (30 derniers jours) ────────
const getOrdersPerDay = async ({ days = 30 } = {}) => {
  const from = new Date();
  from.setDate(from.getDate() - days);
  from.setHours(0, 0, 0, 0);

  return Order.aggregate([
    { $match: { createdAt: { $gte: from } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: '$_id',
        count: 1,
        revenue: 1,
      },
    },
  ]);
};

// ─── Revenus par mois (12 derniers mois) ─────────────────────────
const getRevenuePerMonth = async ({ months = 12 } = {}) => {
  const from = new Date();
  from.setMonth(from.getMonth() - months);
  from.setDate(1);
  from.setHours(0, 0, 0, 0);

  return Order.aggregate([
    {
      $match: {
        status: ORDER_STATUS.DELIVERED,
        createdAt: { $gte: from },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, month: '$_id', revenue: 1, orders: 1 } },
  ]);
};

// ─── Clients inscrits par mois (12 derniers mois) ────────────────
const getCustomerGrowth = async ({ months = 12 } = {}) => {
  const from = new Date();
  from.setMonth(from.getMonth() - months);
  from.setDate(1);
  from.setHours(0, 0, 0, 0);

  return User.aggregate([
    { $match: { role: ROLES.CLIENT, createdAt: { $gte: from } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, month: '$_id', count: 1 } },
  ]);
};

// ─── Restaurants les plus actifs (top 5) ─────────────────────────
const getTopRestaurants = async ({ limit = 5 } = {}) => {
  return Order.aggregate([
    {
      $group: {
        _id: '$restaurantId',
        orders: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0],
          },
        },
      },
    },
    { $sort: { orders: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'restaurants',
        localField: '_id',
        foreignField: '_id',
        as: 'restaurant',
      },
    },
    { $unwind: '$restaurant' },
    {
      $project: {
        _id: 0,
        restaurantId: '$_id',
        name: '$restaurant.name',
        orders: 1,
        revenue: 1,
      },
    },
  ]);
};

// ─── Produits les plus commandés (top 5) ─────────────────────────
const getTopProducts = async ({ limit = 5 } = {}) => {
  return Order.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        name: { $first: '$items.name' },
        totalQuantity: { $sum: '$items.quantity' },
        revenue: {
          $sum: { $multiply: ['$items.price', '$items.quantity'] },
        },
      },
    },
    { $sort: { totalQuantity: -1 } },
    { $limit: limit },
    {
      $project: {
        _id: 0,
        productId: '$_id',
        name: 1,
        totalQuantity: 1,
        revenue: 1,
      },
    },
  ]);
};

// ─── Total livraisons effectuées ─────────────────────────────────
const getDeliveryStats = async () => {
  const [total, delivered, active] = await Promise.all([
    Delivery.countDocuments(),
    Delivery.countDocuments({ status: 'delivered' }),
    Delivery.countDocuments({ status: { $in: ['accepted', 'picked_up'] } }),
  ]);
  return { total, delivered, active };
};

// ─── Stats détaillées d'un restaurant ────────────────────────────
const getRestaurantStats = async (restaurantId) => {
  const [orders, delivered, cancelled, revenueAgg, topProducts] =
    await Promise.all([
      Order.countDocuments({ restaurantId }),
      Order.countDocuments({ restaurantId, status: ORDER_STATUS.DELIVERED }),
      Order.countDocuments({ restaurantId, status: ORDER_STATUS.CANCELLED }),
      Order.aggregate([
        { $match: { restaurantId, status: ORDER_STATUS.DELIVERED } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { restaurantId } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            totalQuantity: { $sum: '$items.quantity' },
          },
        },
        { $sort: { totalQuantity: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, productId: '$_id', name: 1, totalQuantity: 1 } },
      ]),
    ]);

  return {
    totalOrders: orders,
    deliveredOrders: delivered,
    cancelledOrders: cancelled,
    revenue: revenueAgg[0]?.total || 0,
    topProducts,
  };
};
// ─── Ventes par jour (pour un restaurant) ────────────────────────
const getRestaurantDailySales = async (restaurantId, { days = 30 } = {}) => {
  const from = new Date();
  from.setDate(from.getDate() - days);
  from.setHours(0, 0, 0, 0);

  return Order.aggregate([
    {
      $match: {
        restaurantId: new mongoose.Types.ObjectId(restaurantId),
        createdAt: { $gte: from },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        orders: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', orders: 1, revenue: 1 } },
  ]);
};

// ─── Ventes par mois ─────────────────────────────────────────────
const getRestaurantMonthlySales = async (restaurantId, { months = 12 } = {}) => {
  const from = new Date();
  from.setMonth(from.getMonth() - months);
  from.setDate(1);
  from.setHours(0, 0, 0, 0);

  return Order.aggregate([
    {
      $match: {
        restaurantId: new mongoose.Types.ObjectId(restaurantId),
        createdAt: { $gte: from },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        orders: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, month: '$_id', orders: 1, revenue: 1 } },
  ]);
};

// ─── KPI détaillés par statut ────────────────────────────────────
const getRestaurantStatusBreakdown = async (restaurantId) => {
  const result = await Order.aggregate([
    { $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const breakdown = {};
  result.forEach((r) => {
    breakdown[r._id] = r.count;
  });
  return breakdown;
};

// ─── Clients uniques du restaurant ───────────────────────────────
const getRestaurantClientsCount = async (restaurantId) => {
  const result = await Order.aggregate([
    { $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId) } },
    { $group: { _id: '$clientId' } },
    { $count: 'total' },
  ]);
  return result[0]?.total || 0;
};

// ─── Clients d'un restaurant avec stats ─────────────────────────
const getRestaurantClients = async (restaurantId) => {
  const result = await Order.aggregate([
    { $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId) } },
    {
      $group: {
        _id: '$clientId',
        ordersCount: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0],
          },
        },
        lastOrderAt: { $max: '$createdAt' },
      },
    },
    { $sort: { lastOrderAt: -1 } },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'client',
      },
    },
    { $unwind: '$client' },
    {
      $project: {
        _id: 0,
        clientId: '$_id',
        name: '$client.name',
        email: '$client.email',
        phone: '$client.phone',
        isActive: '$client.isActive',
        createdAt: '$client.createdAt',
        ordersCount: 1,
        totalSpent: 1,
        lastOrderAt: 1,
      },
    },
  ]);

  return result;
};

// ─── Détails d'un client (avec historique commandes) ────────────
const getRestaurantClientDetails = async (restaurantId, clientId) => {
  const client = await User.findById(clientId).select('-password');
  if (!client) {
    const err = new Error('Client introuvable');
    err.statusCode = 404;
    throw err;
  }

  const orders = await Order.find({
    restaurantId,
    clientId,
  })
    .sort({ createdAt: -1 })
    .limit(50);

  return {
    client: {
      _id: client._id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      isActive: client.isActive,
      createdAt: client.createdAt,
    },
    orders,
    totalOrders: orders.length,
  };
};
module.exports = {
  getDashboardStats,
  getOrdersPerDay,
  getRevenuePerMonth,
  getCustomerGrowth,
  getTopRestaurants,
  getTopProducts,
  getDeliveryStats,
  getRestaurantStats,
  // Nouveaux
  getRestaurantDailySales,
  getRestaurantMonthlySales,
  getRestaurantStatusBreakdown,
  getRestaurantClientsCount,
  getRestaurantClients,
  getRestaurantClientDetails,
};