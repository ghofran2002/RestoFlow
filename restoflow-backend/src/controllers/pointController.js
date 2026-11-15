const pointService = require('../services/pointService');

// GET /api/restaurants/:id/wallet
const getWallet = async (req, res, next) => {
  try {
    const result = await pointService.getWallet(req.params.id);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// POST /api/restaurants/:id/wallet/credit  (admin only)
const creditWallet = async (req, res, next) => {
  try {
    const { amount, note } = req.body;
    const result = await pointService.creditWallet({
      restaurantId: req.params.id,
      amount,
      authorId: req.user._id,
      note,
    });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = { getWallet, creditWallet };