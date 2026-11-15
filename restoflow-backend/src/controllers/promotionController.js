const promotionService = require('../services/promotionService');

const createPromotion = async (req, res, next) => {
  try {
    const promotion = await promotionService.createPromotion(
      req.params.restaurantId,
      req.body,
      req.user
    );
    res.status(201).json({ success: true, promotion });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

const listPromotions = async (req, res, next) => {
  try {
    const promotions = await promotionService.listPromotions(
      req.params.restaurantId
    );
    res.status(200).json({ success: true, promotions });
  } catch (error) {
    next(error);
  }
};

const updatePromotion = async (req, res, next) => {
  try {
    const promotion = await promotionService.updatePromotion(
      req.params.promotionId,
      req.body,
      req.user
    );
    res.status(200).json({ success: true, promotion });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

const deletePromotion = async (req, res, next) => {
  try {
    const result = await promotionService.deletePromotion(
      req.params.promotionId,
      req.user
    );
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = {
  createPromotion,
  listPromotions,
  updatePromotion,
  deletePromotion,
};