const Restaurant = require('../models/Restaurant');
const Wallet = require('../models/Wallet');
const User = require('../models/User');
const { RESTAURANT_STATUS, ROLES } = require('../utils/constants');

// ─── Créer un restaurant + wallet + compte owner ────────────────
const createRestaurant = async (data, adminId) => {
  const {
    name, email, phone, description, address, logo,
    ownerEmail, ownerName, ownerPassword,
  } = data;

  if (!ownerEmail) {
    const err = new Error('ownerEmail is required');
    err.statusCode = 400;
    throw err;
  }

  let owner = await User.findOne({ email: ownerEmail });

  if (!owner) {
    if (!ownerName || !ownerPassword) {
      const err = new Error('ownerName and ownerPassword are required');
      err.statusCode = 400;
      throw err;
    }
    owner = await User.create({
      name: ownerName,
      email: ownerEmail,
      password: ownerPassword,
      role: ROLES.RESTAURANT_ADMIN,
    });
  } else if (owner.role !== ROLES.RESTAURANT_ADMIN && owner.role !== ROLES.ADMIN) {
    const err = new Error('Existing user is not a restaurant admin');
    err.statusCode = 400;
    throw err;
  }

  const restaurant = await Restaurant.create({
  name, email, phone, description, logo, address,
  // 🔥 Statut basé sur les points (0 au départ → pending)
  status: RESTAURANT_STATUS.PENDING,
  ownerId: owner._id,
});

  const wallet = await Wallet.create({
    restaurantId: restaurant._id,
    balance: 0,
  });

  restaurant.walletId = wallet._id;
  await restaurant.save();

  owner.restaurantId = restaurant._id;
  await owner.save();

  return restaurant.populate(['ownerId', 'walletId']);
};

// ─── Lister les restaurants (filtré par rôle) ───────────────────
const listRestaurants = async ({ search, status, page = 1, limit = 20, requester }) => {
  const query = {};

  // 🔥 RÈGLES DE SÉCURITÉ PAR RÔLE
  if (requester.role === ROLES.CLIENT) {
    // Client : ne voit QUE les restaurants actifs
    query.status = RESTAURANT_STATUS.ACTIVE;
  } else if (requester.role === ROLES.RESTAURANT_ADMIN) {
    // Owner : ne voit QUE son restaurant
    query.ownerId = requester._id;
    if (status) query.status = status;
  } else {
    // Admin : voit tout
    if (status) query.status = status;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { 'address.city': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Restaurant.find(query)
      .populate('ownerId', 'name email')
      .populate('walletId', 'balance')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Restaurant.countDocuments(query),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

// ─── Récupérer un restaurant par ID ─────────────────────────────
const getRestaurantById = async (id) => {
  const restaurant = await Restaurant.findById(id)
    .populate('ownerId', 'name email phone')
    .populate('walletId', 'balance');

  if (!restaurant) {
    const err = new Error('Restaurant not found');
    err.statusCode = 404;
    throw err;
  }

  return restaurant;
};

// ─── Mettre à jour un restaurant ────────────────────────────────
const updateRestaurant = async (id, updates, requester) => {
  const restaurant = await Restaurant.findById(id);
  if (!restaurant) {
    const err = new Error('Restaurant not found');
    err.statusCode = 404;
    throw err;
  }

  if (
    requester.role === ROLES.RESTAURANT_ADMIN &&
    restaurant.ownerId.toString() !== requester._id.toString()
  ) {
    const err = new Error('You can only edit your own restaurant');
    err.statusCode = 403;
    throw err;
  }

  const allowed = ['name', 'email', 'phone', 'description', 'logo', 'address'];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) {
      restaurant[field] = updates[field];
    }
  });

  await restaurant.save();
  return restaurant.populate(['ownerId', 'walletId']);
};

// ─── Changer le statut (admin only) ─────────────────────────────
const changeStatus = async (id, newStatus) => {
  if (!Object.values(RESTAURANT_STATUS).includes(newStatus)) {
    const err = new Error('Invalid restaurant status');
    err.statusCode = 400;
    throw err;
  }

  const restaurant = await Restaurant.findByIdAndUpdate(
    id,
    { status: newStatus },
    { new: true, runValidators: true }
  ).populate(['ownerId', 'walletId']);

  if (!restaurant) {
    const err = new Error('Restaurant not found');
    err.statusCode = 404;
    throw err;
  }

  return restaurant;
};

// ─── Mettre à jour le profil complet ────────────────────────────
const updateProfile = async (restaurantId, updates, requester) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const err = new Error('Restaurant introuvable');
    err.statusCode = 404;
    throw err;
  }

  if (restaurant.ownerId.toString() !== requester._id.toString()) {
    const err = new Error('Vous ne pouvez modifier que votre propre restaurant');
    err.statusCode = 403;
    throw err;
  }

  const allowed = [
    'name', 'email', 'phone', 'description', 'logo',
    'address', 'coverImage', 'openingHours', 'deliveryFee', 'cuisineType',
  ];

  allowed.forEach((field) => {
    if (updates[field] !== undefined) {
      restaurant[field] = updates[field];
    }
  });

  await restaurant.save();
  return restaurant.populate(['ownerId', 'walletId']);
};
// ─── Supprimer un restaurant (admin only) ───────────────────────
const deleteRestaurant = async (restaurantId) => {
  const Restaurant = require('../models/Restaurant');
  const Wallet = require('../models/Wallet');
  const PointMovement = require('../models/PointMovement');
  const Category = require('../models/Category');
  const Product = require('../models/Product');
  const Order = require('../models/Order');
  const Delivery = require('../models/Delivery');
  const User = require('../models/User');

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const err = new Error('Restaurant introuvable');
    err.statusCode = 404;
    throw err;
  }

  // 🔒 Vérifier qu'il n'y a pas de commandes en cours
  const activeOrders = await Order.countDocuments({
    restaurantId,
    status: { $in: ['pending', 'accepted', 'preparing', 'ready', 'in_delivery'] },
  });

  if (activeOrders > 0) {
    const err = new Error(
      `Impossible de supprimer : ${activeOrders} commande(s) en cours.`
    );
    err.statusCode = 400;
    throw err;
  }

  // 🗑️ Suppression en cascade
  const deletedStats = {
    restaurant: restaurant.name,
    wallet: 0,
    pointMovements: 0,
    categories: 0,
    products: 0,
    orders: 0,
    deliveries: 0,
    ownersUnlinked: 0,
  };

  // 1. Supprimer le wallet
  const wallet = await Wallet.findOne({ restaurantId });
  if (wallet) {
    const movements = await PointMovement.deleteMany({ walletId: wallet._id });
    deletedStats.pointMovements = movements.deletedCount;
    await wallet.deleteOne();
    deletedStats.wallet = 1;
  }

  // 2. Supprimer les catégories
  const cats = await Category.deleteMany({ restaurantId });
  deletedStats.categories = cats.deletedCount;

  // 3. Supprimer les produits
  const prods = await Product.deleteMany({ restaurantId });
  deletedStats.products = prods.deletedCount;

  // 4. Supprimer les commandes terminées (historique)
  const orders = await Order.deleteMany({ restaurantId });
  deletedStats.orders = orders.deletedCount;

  // 5. Supprimer les livraisons liées
  const deliveries = await Delivery.deleteMany({ restaurantId });
  deletedStats.deliveries = deliveries.deletedCount;

  // 6. Délier les owners (ne pas supprimer les users)
  const owners = await User.updateMany(
    { restaurantId },
    { $set: { restaurantId: null } }
  );
  deletedStats.ownersUnlinked = owners.modifiedCount;

  // 7. Supprimer le restaurant
  await restaurant.deleteOne();

  return deletedStats;
};

module.exports = {
  createRestaurant,
  listRestaurants,
  getRestaurantById,
  updateRestaurant,
  changeStatus,
  updateProfile,
  deleteRestaurant,  // 🔥
};
