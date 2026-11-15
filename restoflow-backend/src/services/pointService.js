const Wallet = require('../models/Wallet');
const PointMovement = require('../models/PointMovement');
const Restaurant = require('../models/Restaurant');
const { RESTAURANT_STATUS } = require('../utils/constants');

/**
 * Synchroniser le statut du restaurant selon son solde
 * - Points > 0 → active (si pas bloqué/paused par admin)
 * - Points = 0 → pending (bloqué automatiquement)
 */
const syncRestaurantStatus = async (restaurantId) => {
  const wallet = await Wallet.findOne({ restaurantId });
  const restaurant = await Restaurant.findById(restaurantId);
  
  if (!restaurant || !wallet) return;

  // Ne pas toucher aux statuts manuels de l'admin
  if (['blocked', 'rejected'].includes(restaurant.status)) {
    return;
  }

  let newStatus;

  if (wallet.balance > 0) {
    // Si solde > 0 et status n'est pas déjà active
    if (restaurant.status !== RESTAURANT_STATUS.ACTIVE) {
      newStatus = RESTAURANT_STATUS.ACTIVE;
    }
  } else {
    // Si solde = 0, forcer pending
    if (restaurant.status !== RESTAURANT_STATUS.PENDING) {
      newStatus = RESTAURANT_STATUS.PENDING;
    }
  }

  if (newStatus) {
    restaurant.status = newStatus;
    await restaurant.save();
    console.log(`🔄 Statut auto: ${restaurant.name} → ${newStatus} (solde: ${wallet.balance})`);
  }
};

/**
 * Get wallet balance + recent movements for a restaurant
 */
const getWallet = async (restaurantId) => {
  const wallet = await Wallet.findOne({ restaurantId });
  if (!wallet) {
    const err = new Error('Wallet not found for this restaurant');
    err.statusCode = 404;
    throw err;
  }

  const movements = await PointMovement.find({ walletId: wallet._id })
    .populate('authorId', 'name email')
    .sort({ createdAt: -1 })
    .limit(50);

  return { wallet, movements };
};

/**
 * Credit a restaurant's wallet (admin only — RG-03)
 */
const creditWallet = async ({ restaurantId, amount, authorId, note }) => {
  if (!Number.isInteger(amount) || amount <= 0) {
    const err = new Error('Amount must be a positive integer');
    err.statusCode = 400;
    throw err;
  }

  const wallet = await Wallet.findOne({ restaurantId });
  if (!wallet) {
    const err = new Error('Wallet not found for this restaurant');
    err.statusCode = 404;
    throw err;
  }

  wallet.balance += amount;
  await wallet.save();

  const movement = await PointMovement.create({
    walletId: wallet._id,
    restaurantId,
    type: 'credit',
    amount,
    reason: 'admin_credit',
    authorId,
    note,
  });

  // 🔥 Synchroniser le statut
  await syncRestaurantStatus(restaurantId);

  return { wallet, movement };
};

/**
 * Debit a restaurant's wallet (used when an order is accepted — RG-04)
 */
const debitWallet = async ({ restaurantId, amount, authorId, orderId, note }) => {
  if (!Number.isInteger(amount) || amount <= 0) {
    const err = new Error('Amount must be a positive integer');
    err.statusCode = 400;
    throw err;
  }

  const wallet = await Wallet.findOne({ restaurantId });
  if (!wallet) {
    const err = new Error('Wallet not found for this restaurant');
    err.statusCode = 404;
    throw err;
  }

  if (wallet.balance < amount) {
    const err = new Error('Insufficient points balance');
    err.statusCode = 400;
    throw err;
  }

  wallet.balance -= amount;
  await wallet.save();

  const movement = await PointMovement.create({
    walletId: wallet._id,
    restaurantId,
    type: 'debit',
    amount,
    reason: 'order_consumption',
    authorId,
    orderId,
    note,
  });

  // 🔥 Synchroniser le statut
  await syncRestaurantStatus(restaurantId);

  return { wallet, movement };
};

/**
 * Check if a restaurant can receive orders (RG-02, RG-04)
 */
const canReceiveOrders = async (restaurant) => {
  if (restaurant.status !== RESTAURANT_STATUS.ACTIVE) {
    return {
      canReceive: false,
      reason: `Restaurant status is "${restaurant.status}" — must be "active"`,
    };
  }

  const wallet = await Wallet.findOne({ restaurantId: restaurant._id });
  if (!wallet || wallet.balance <= 0) {
    return {
      canReceive: false,
      reason: 'Insufficient points balance',
    };
  }

  return { canReceive: true, reason: null };
};

module.exports = {
  getWallet,
  creditWallet,
  debitWallet,
  canReceiveOrders,
  syncRestaurantStatus, // 🔥 export
};