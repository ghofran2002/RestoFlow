const WalletRequest = require('../models/WalletRequest');
const Wallet = require('../models/Wallet');
const PointMovement = require('../models/PointMovement');
const Restaurant = require('../models/Restaurant');

// Créer une demande de recharge (restaurant_admin)
const createRequest = async ({ restaurantId, amount, note, requester }) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const err = new Error('Restaurant introuvable');
    err.statusCode = 404;
    throw err;
  }

  if (restaurant.ownerId.toString() !== requester._id.toString()) {
    const err = new Error('Vous ne pouvez faire une demande que pour votre restaurant');
    err.statusCode = 403;
    throw err;
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    const err = new Error('Le montant doit être un entier positif');
    err.statusCode = 400;
    throw err;
  }

  const request = await WalletRequest.create({
    restaurantId,
    amount,
    note,
  });

  return request.populate(['restaurantId']);
};

// Lister mes demandes (restaurant_admin)
const listMyRequests = async (restaurantId) => {
  return WalletRequest.find({ restaurantId })
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });
};

// Lister toutes les demandes (admin)
const listAllRequests = async ({ status } = {}) => {
  const query = {};
  if (status) query.status = status;

  return WalletRequest.find(query)
    .populate('restaurantId', 'name email')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });
};

// Approuver une demande (admin)
const approveRequest = async (requestId, adminId) => {
  const request = await WalletRequest.findById(requestId);
  if (!request) {
    const err = new Error('Demande introuvable');
    err.statusCode = 404;
    throw err;
  }

  if (request.status !== 'pending') {
    const err = new Error('Cette demande a déjà été traitée');
    err.statusCode = 400;
    throw err;
  }

  // Créditer le wallet
  const wallet = await Wallet.findOne({ restaurantId: request.restaurantId });
  if (!wallet) {
    const err = new Error('Wallet introuvable');
    err.statusCode = 404;
    throw err;
  }

  wallet.balance += request.amount;
  await wallet.save();

  // Créer le mouvement de points
  await PointMovement.create({
    walletId: wallet._id,
    restaurantId: request.restaurantId,
    type: 'credit',
    amount: request.amount,
    reason: 'admin_credit',
    authorId: adminId,
    note: `Recharge approuvée (demande ${request._id})`,
  });
  const pointService = require('./pointService');
  await pointService.syncRestaurantStatus(request.restaurantId);

  // Mettre à jour la demande
  request.status = 'approved';
  request.reviewedBy = adminId;
  request.reviewedAt = new Date();
  await request.save();

  return request.populate(['restaurantId', 'reviewedBy']);
};

// Rejeter une demande (admin)
const rejectRequest = async (requestId, adminId, reason) => {
  const request = await WalletRequest.findById(requestId);
  if (!request) {
    const err = new Error('Demande introuvable');
    err.statusCode = 404;
    throw err;
  }

  if (request.status !== 'pending') {
    const err = new Error('Cette demande a déjà été traitée');
    err.statusCode = 400;
    throw err;
  }

  request.status = 'rejected';
  request.reviewedBy = adminId;
  request.reviewedAt = new Date();
  request.rejectionReason = reason || null;
  await request.save();

  return request.populate(['restaurantId', 'reviewedBy']);
};

module.exports = {
  createRequest,
  listMyRequests,
  listAllRequests,
  approveRequest,
  rejectRequest,
};