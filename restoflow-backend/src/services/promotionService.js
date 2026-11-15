const Promotion = require('../models/Promotion');
const Restaurant = require('../models/Restaurant');

const assertCanManage = async (restaurantId, requester) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const err = new Error('Restaurant introuvable');
    err.statusCode = 404;
    throw err;
  }
  if (restaurant.ownerId.toString() !== requester._id.toString()) {
    const err = new Error('Vous ne pouvez gérer que les promotions de votre restaurant');
    err.statusCode = 403;
    throw err;
  }
  return restaurant;
};

const createPromotion = async (restaurantId, data, requester) => {
  await assertCanManage(restaurantId, requester);

  const { name, code, discountPercent, startDate, endDate, maxUsage } = data;

  const existing = await Promotion.findOne({ restaurantId, code: code.toUpperCase() });
  if (existing) {
    const err = new Error('Ce code promo existe déjà');
    err.statusCode = 400;
    throw err;
  }

  return Promotion.create({
    restaurantId,
    name,
    code: code.toUpperCase(),
    discountPercent,
    startDate,
    endDate,
    maxUsage: maxUsage || null,
  });
};

const listPromotions = async (restaurantId) => {
  return Promotion.find({ restaurantId }).sort({ createdAt: -1 });
};

const updatePromotion = async (promotionId, data, requester) => {
  const promotion = await Promotion.findById(promotionId);
  if (!promotion) {
    const err = new Error('Promotion introuvable');
    err.statusCode = 404;
    throw err;
  }

  await assertCanManage(promotion.restaurantId, requester);

  const allowed = ['name', 'code', 'discountPercent', 'startDate', 'endDate', 'isActive', 'maxUsage'];
  allowed.forEach((field) => {
    if (data[field] !== undefined) {
      promotion[field] = field === 'code' ? data[field].toUpperCase() : data[field];
    }
  });

  await promotion.save();
  return promotion;
};

const deletePromotion = async (promotionId, requester) => {
  const promotion = await Promotion.findById(promotionId);
  if (!promotion) {
    const err = new Error('Promotion introuvable');
    err.statusCode = 404;
    throw err;
  }

  await assertCanManage(promotion.restaurantId, requester);

  await promotion.deleteOne();
  return { message: 'Promotion supprimée' };
};

module.exports = {
  createPromotion,
  listPromotions,
  updatePromotion,
  deletePromotion,
};