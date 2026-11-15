const walletService = require('../services/walletService');

// POST /api/wallet/requests (restaurant_admin)
const createRequest = async (req, res, next) => {
  try {
    const { restaurantId, amount, note } = req.body;
    const request = await walletService.createRequest({
      restaurantId,
      amount: Number(amount),
      note,
      requester: req.user,
    });
    res.status(201).json({ success: true, request });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/wallet/requests/mine?restaurantId=...
const listMyRequests = async (req, res, next) => {
  try {
    const { restaurantId } = req.query;
    const requests = await walletService.listMyRequests(restaurantId);
    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// GET /api/wallet/requests (admin)
const listAllRequests = async (req, res, next) => {
  try {
    const requests = await walletService.listAllRequests({
      status: req.query.status,
    });
    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/wallet/requests/:id/approve (admin)
const approveRequest = async (req, res, next) => {
  try {
    const request = await walletService.approveRequest(
      req.params.id,
      req.user._id
    );
    res.status(200).json({ success: true, request });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/wallet/requests/:id/reject (admin)
const rejectRequest = async (req, res, next) => {
  try {
    const request = await walletService.rejectRequest(
      req.params.id,
      req.user._id,
      req.body.reason
    );
    res.status(200).json({ success: true, request });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = {
  createRequest,
  listMyRequests,
  listAllRequests,
  approveRequest,
  rejectRequest,
};