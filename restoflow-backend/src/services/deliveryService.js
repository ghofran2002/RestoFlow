const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const {
  ORDER_STATUS,
  DELIVERY_STATUS,
} = require('../utils/constants');
const platformSettingService = require('./platformSettingService');

// ─── List available deliveries (livreurs see open jobs) ──────────
const listAvailableDeliveries = async ({ page = 1, limit = 20 }) => {
  const query = { status: DELIVERY_STATUS.AVAILABLE };
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Delivery.find(query)
      .populate('restaurantId', 'name address phone')
      .populate('clientId', 'name phone')
      .populate('orderId', 'orderNumber totalAmount items')
      .sort({ createdAt: 1 }) // oldest first — first-come-first-served
      .skip(skip)
      .limit(limit),
    Delivery.countDocuments(query),
  ]);

  return {
    items,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

// ─── Livreur's own deliveries ────────────────────────────────────
const listMyDeliveries = async (livreurId, { status } = {}) => {
  const query = { livreurId };
  if (status) query.status = status;

  return Delivery.find(query)
    .populate('restaurantId', 'name address phone')
    .populate('clientId', 'name phone')
    .populate('orderId', 'orderNumber totalAmount items deliveryAddress')
    .sort({ createdAt: -1 });
};

// ─── Accept a delivery (first-come-first-served) ─────────────────
const acceptDelivery = async (deliveryId, livreurId) => {
  // Atomic update — only succeeds if still available
  const delivery = await Delivery.findOneAndUpdate(
    { _id: deliveryId, status: DELIVERY_STATUS.AVAILABLE },
    {
      $set: {
        livreurId,
        status: DELIVERY_STATUS.ACCEPTED,
        acceptedAt: new Date(),
      },
    },
    { new: true }
  );

  if (!delivery) {
    const err = new Error(
      'Delivery not available — someone else may have accepted it'
    );
    err.statusCode = 409;
    throw err;
  }

  return delivery.populate([
    'restaurantId',
    'clientId',
    'orderId',
  ]);
};

// ─── Update delivery status (picked_up, delivered) ───────────────
const updateDeliveryStatus = async (deliveryId, newStatus, livreurId) => {
  const delivery = await Delivery.findById(deliveryId);
  if (!delivery) {
    const err = new Error('Delivery not found');
    err.statusCode = 404;
    throw err;
  }

  if (delivery.livreurId?.toString() !== livreurId.toString()) {
    const err = new Error('This delivery is not assigned to you');
    err.statusCode = 403;
    throw err;
  }

  // Allowed transitions
  const allowed = {
    [DELIVERY_STATUS.ACCEPTED]: [DELIVERY_STATUS.PICKED_UP],
    [DELIVERY_STATUS.PICKED_UP]: [DELIVERY_STATUS.DELIVERED],
    [DELIVERY_STATUS.DELIVERED]: [],
    [DELIVERY_STATUS.CANCELLED]: [],
  };

  if (!(allowed[delivery.status] || []).includes(newStatus)) {
    const err = new Error(
      `Cannot transition delivery from "${delivery.status}" to "${newStatus}"`
    );
    err.statusCode = 400;
    throw err;
  }

  delivery.status = newStatus;

  if (newStatus === DELIVERY_STATUS.PICKED_UP) {
    delivery.pickedUpAt = new Date();
    // Also mark the order as in_delivery
    await Order.findByIdAndUpdate(delivery.orderId, {
      status: ORDER_STATUS.IN_DELIVERY,
      $push: {
        statusHistory: {
          status: ORDER_STATUS.IN_DELIVERY,
          at: new Date(),
          by: livreurId,
          note: 'Picked up by livreur',
        },
      },
    });
  }

  if (newStatus === DELIVERY_STATUS.DELIVERED) {
    delivery.deliveredAt = new Date();
    const order = await Order.findById(delivery.orderId);
    if (!order) {
      const err = new Error('Commande introuvable');
      err.statusCode = 404;
      throw err;
    }
    const { commissionRate } = await platformSettingService.getCommissionSetting();
    const commissionAmount = Number(
      ((order.totalAmount * commissionRate) / 100).toFixed(2)
    );
    // Mark the order as delivered
    await Order.findByIdAndUpdate(delivery.orderId, {
      status: ORDER_STATUS.DELIVERED,
      paymentStatus: 'paid', // simplified — real payment flow later
      commissionRate,
      commissionAmount,
      $push: {
        statusHistory: {
          status: ORDER_STATUS.DELIVERED,
          at: new Date(),
          by: livreurId,
          note: 'Delivered to client',
        },
      },
    });
  }

  await delivery.save();
  return delivery.populate(['restaurantId', 'clientId', 'orderId']);
};

// ─── Share GPS position (RG-11) ──────────────────────────────────
const updatePosition = async (deliveryId, livreurId, { lat, lng }) => {
  const delivery = await Delivery.findById(deliveryId);
  if (!delivery) {
    const err = new Error('Delivery not found');
    err.statusCode = 404;
    throw err;
  }
  if (delivery.livreurId?.toString() !== livreurId.toString()) {
    const err = new Error('Not your delivery');
    err.statusCode = 403;
    throw err;
  }

  delivery.currentPosition = { lat, lng, updatedAt: new Date() };
  await delivery.save();
  return delivery;
};

module.exports = {
  listAvailableDeliveries,
  listMyDeliveries,
  acceptDelivery,
  updateDeliveryStatus,
  updatePosition,
};