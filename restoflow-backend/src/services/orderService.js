const Order = require('../models/Order');
const Product = require('../models/Product');
const Restaurant = require('../models/Restaurant');
const Delivery = require('../models/Delivery');
const pointService = require('./pointService');
const platformSettingService = require('./platformSettingService');
const {
  ORDER_STATUS,
  DELIVERY_STATUS,
  POINTS_PER_ORDER,
  ROLES,
} = require('../utils/constants');

// ─── Helper: Generate order number ───────────────────────────────
const generateOrderNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000; // 4-digit
  return `ORD-${y}${m}${d}-${rand}`;
};

// ─── Helper: Check if a status transition is allowed ─────────────
const TRANSITIONS = {
  [ORDER_STATUS.PENDING]: [
    ORDER_STATUS.ACCEPTED,
    ORDER_STATUS.REFUSED,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.ACCEPTED]: [ORDER_STATUS.PREPARING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PREPARING]: [ORDER_STATUS.READY, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.READY]: [ORDER_STATUS.IN_DELIVERY],
  [ORDER_STATUS.IN_DELIVERY]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.REFUSED]: [],
  [ORDER_STATUS.CANCELLED]: [],
};

const canTransition = (from, to) => {
  return (TRANSITIONS[from] || []).includes(to);
};

// ─── Create an order (EF-24) ─────────────────────────────────────
const createOrder = async (data, clientId) => {
  const { restaurantId, items, deliveryAddress, notes, paymentMethod } = data;

  if (!items || items.length === 0) {
    const err = new Error('Order must have at least one item');
    err.statusCode = 400;
    throw err;
  }
  const User = require('../models/User');
  const client = await User.findById(clientId);
  if (!client) {
    const err = new Error('Client introuvable');
    err.statusCode = 404;
    throw err;
  }
  if (!client.phone || client.phone.trim().length < 6) {
    const err = new Error(
      'Un numéro de téléphone est requis pour passer une commande. Veuillez compléter votre profil.'
    );
    err.statusCode = 400;
    throw err;
  }

  // 1. Restaurant must exist
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const err = new Error('Restaurant not found');
    err.statusCode = 404;
    throw err;
  }

  // 2. Restaurant must be eligible (RG-02, RG-04)
  const eligibility = await pointService.canReceiveOrders(restaurant);
  if (!eligibility.canReceive) {
    const err = new Error(
      `Restaurant cannot receive orders: ${eligibility.reason}`
    );
    err.statusCode = 400;
    throw err;
  }

  // 3. Validate products belong to this restaurant + are available
  const productIds = items.map((i) => i.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    restaurantId,
  });

  if (products.length !== items.length) {
    const err = new Error('One or more products are invalid');
    err.statusCode = 400;
    throw err;
  }

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId.toString());
    if (!product.isAvailable) {
      const err = new Error(`Product "${product.name}" is currently unavailable`);
      err.statusCode = 400;
      throw err;
    }
    if (!item.quantity || item.quantity < 1) {
      const err = new Error('Item quantity must be at least 1');
      err.statusCode = 400;
      throw err;
    }

    orderItems.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    });
    subtotal += product.price * item.quantity;
  }

  // 4. Create the order
  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    clientId,
    restaurantId,
    items: orderItems,
    subtotal,
    totalAmount: subtotal, // delivery fees would be added here later
    deliveryAddress,
    notes,
    status: ORDER_STATUS.PENDING,
    paymentStatus: paymentMethod === 'cod' ? 'cod' : 'pending',
    statusHistory: [
      { status: ORDER_STATUS.PENDING, by: clientId, note: 'Order placed' },
    ],
  });

  return order.populate(['clientId', 'restaurantId']);
};

// ─── List orders (filtered by role) ──────────────────────────────
const listOrders = async ({ requester, status, search, page = 1, limit = 20 }) => {
  const query = {};

  // Sécurité : filtrer selon le rôle
  if (requester.role === ROLES.CLIENT) {
    query.clientId = requester._id;
  } else if (requester.role === ROLES.RESTAURANT_ADMIN) {
    const restaurant = await Restaurant.findOne({ ownerId: requester._id });
    if (!restaurant) {
      return { items: [], pagination: { total: 0, page, limit, pages: 0 } };
    }
    query.restaurantId = restaurant._id;
  }
  // Admin : voit tout

  if (status) query.status = status;

  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Order.find(query)
      .populate('clientId', 'name email phone')
      .populate('restaurantId', 'name address')
      .populate({
        path: 'deliveryId',
        populate: { path: 'livreurId', select: 'name phone' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(query),
  ]);

  return {
    items,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

// ─── Get one order ───────────────────────────────────────────────
const getOrderById = async (orderId, requester) => {
  const order = await Order.findById(orderId)
    .populate('clientId', 'name email phone')
    .populate('restaurantId', 'name address phone')
    .populate('deliveryId');

  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }

  // Access control
  if (requester.role === ROLES.CLIENT) {
    if (order.clientId._id.toString() !== requester._id.toString()) {
      const err = new Error('You can only view your own orders');
      err.statusCode = 403;
      throw err;
    }
  } else if (requester.role === ROLES.RESTAURANT_ADMIN) {
    const myRestaurant = await Restaurant.findOne({ ownerId: requester._id });
    if (!myRestaurant || order.restaurantId._id.toString() !== myRestaurant._id.toString()) {
      const err = new Error('You can only view your restaurant orders');
      err.statusCode = 403;
      throw err;
    }
  }

  return order;
};

// ─── Update order status (lifecycle) ────────────────────────────
const updateOrderStatus = async (orderId, newStatus, requester, note) => {
  const order = await Order.findById(orderId);
  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }

  // Role-based transition permission
  const isOwner = async () => {
    const r = await Restaurant.findById(order.restaurantId);
    return r && r.ownerId.toString() === requester._id.toString();
  };

  if (requester.role === ROLES.RESTAURANT_ADMIN) {
    const ok = await isOwner();
    if (!ok) {
      const err = new Error('You can only manage your own restaurant orders');
      err.statusCode = 403;
      throw err;
    }
  } else if (requester.role === ROLES.CLIENT) {
    if (order.clientId.toString() !== requester._id.toString()) {
      const err = new Error('You can only manage your own orders');
      err.statusCode = 403;
      throw err;
    }
    // Clients can only cancel their own order
    if (newStatus !== ORDER_STATUS.CANCELLED) {
      const err = new Error('Clients can only cancel orders');
      err.statusCode = 403;
      throw err;
    }
    if (order.status !== ORDER_STATUS.PENDING) {
      const err = new Error('You can only cancel pending orders');
      err.statusCode = 400;
      throw err;
    }
  }

  // Validate transition
  if (!canTransition(order.status, newStatus)) {
    const err = new Error(
      `Cannot transition from "${order.status}" to "${newStatus}"`
    );
    err.statusCode = 400;
    throw err;
  }

  // If accepting: deduct points + create delivery
  if (newStatus === ORDER_STATUS.ACCEPTED) {
    try {
      await pointService.debitWallet({
        restaurantId: order.restaurantId,
        amount: POINTS_PER_ORDER,
        authorId: requester._id,
        orderId: order._id,
        note: `Points consumed for order ${order.orderNumber}`,
      });
    } catch (error) {
      const err = new Error(
        `Cannot accept order: ${error.message}`
      );
      err.statusCode = 400;
      throw err;
    }

    // Create delivery object (waiting for a livreur)
    const delivery = await Delivery.create({
      orderId: order._id,
      restaurantId: order.restaurantId,
      clientId: order.clientId,
      status: DELIVERY_STATUS.AVAILABLE,
    });

    order.deliveryId = delivery._id;
  }

  order.status = newStatus;
  if (newStatus === ORDER_STATUS.DELIVERED) {
    const { commissionRate } = await platformSettingService.getCommissionSetting();
    order.commissionRate = commissionRate;
    order.commissionAmount = Number(
      ((order.totalAmount * commissionRate) / 100).toFixed(2)
    );
  }
  order.statusHistory.push({
    status: newStatus,
    by: requester._id,
    note: note || null,
  });

  await order.save();
  return order.populate(['clientId', 'restaurantId', 'deliveryId']);
};

// Assigner manuellement un livreur à une commande (par restaurant_admin)
const assignLivreur = async (orderId, livreurId, requester) => {
  const Order = require('../models/Order');
  const Delivery = require('../models/Delivery');
  const User = require('../models/User');
  const Restaurant = require('../models/Restaurant');
  const { DELIVERY_STATUS } = require('../utils/constants');

  const order = await Order.findById(orderId);
  if (!order) {
    const err = new Error('Commande introuvable');
    err.statusCode = 404;
    throw err;
  }

  // Vérifier que le restaurant appartient à l'owner
  const restaurant = await Restaurant.findById(order.restaurantId);
  if (!restaurant || restaurant.ownerId.toString() !== requester._id.toString()) {
    const err = new Error('Vous ne pouvez assigner que les commandes de votre restaurant');
    err.statusCode = 403;
    throw err;
  }

  // Vérifier que le livreur existe et est disponible
  const livreur = await User.findOne({ _id: livreurId, role: 'livreur', isActive: true });
  if (!livreur) {
    const err = new Error('Livreur introuvable ou inactif');
    err.statusCode = 404;
    throw err;
  }

  // Trouver la livraison liée
  let delivery = order.deliveryId ? await Delivery.findById(order.deliveryId) : null;
  if (!delivery) {
    const err = new Error('Aucune livraison associée. La commande doit d\'abord être acceptée.');
    err.statusCode = 400;
    throw err;
  }

  if (delivery.livreurId) {
    const err = new Error('Un livreur est déjà assigné à cette livraison');
    err.statusCode = 400;
    throw err;
  }

  // Assigner
  delivery.livreurId = livreurId;
  delivery.status = DELIVERY_STATUS.ACCEPTED;
  delivery.acceptedAt = new Date();
  await delivery.save();

  return delivery.populate(['restaurantId', 'clientId', 'orderId', 'livreurId']);
};
module.exports = {
  createOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
  assignLivreur, // 🆕
};
