const Order = require('../models/Order');
const platformSettingService = require('../services/platformSettingService');

// GET /api/payments
const listPayments = async (req, res, next) => {
  try {
    const { search, status, method, page = 1, limit = 20 } = req.query;

    const query = {};

    if (status) query.paymentStatus = status;
    if (method) query.paymentMethod = method;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('clientId', 'name email')
        .populate('restaurantId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Order.countDocuments(query),
    ]);

    const { commissionRate } = await platformSettingService.getCommissionSetting();

    // Transformer en objet "payment"
    const payments = orders.map((o) => ({
      _id: o._id,
      orderNumber: o.orderNumber,
      client: o.clientId,
      restaurant: o.restaurantId,
      amount: o.totalAmount,
      method: o.paymentMethod || 'cod',
      status: o.paymentStatus,
      createdAt: o.createdAt,
      commissionRate: o.commissionRate ?? (o.status === 'delivered' ? commissionRate : null),
      commissionAmount:
        o.commissionAmount ??
        (o.status === 'delivered'
          ? Number(((o.totalAmount * commissionRate) / 100).toFixed(2))
          : null),
    }));

    res.status(200).json({
      success: true,
      payments,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/payments/stats
const getPaymentStats = async (req, res, next) => {
  try {
    const { commissionRate } = await platformSettingService.getCommissionSetting();
    const totalPaidAgg = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const deliveredCommissionAgg = await Order.aggregate([
      { $match: { status: 'delivered' } },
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
    const commissionTotal = Number(
      (deliveredCommissionAgg[0]?.total || 0).toFixed(2)
    );

    const byMethod = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      {
        $group: {
          _id: '$paymentMethod',
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const statusCounts = await Order.aggregate([
      { $group: { _id: '$paymentStatus', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalPaid: totalPaidAgg[0]?.total || 0,
        byMethod: byMethod.map((m) => ({
          method: m._id || 'cod',
          total: m.total,
          count: m.count,
        })),
        byStatus: statusCounts.map((s) => ({
          status: s._id || 'pending',
          count: s.count,
        })),
        commissionRate,
        commissionTotal,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { listPayments, getPaymentStats };