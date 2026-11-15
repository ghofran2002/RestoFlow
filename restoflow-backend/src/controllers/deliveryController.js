const deliveryService = require('../services/deliveryService');

// GET /api/deliveries/available  (livreur only)
const listAvailable = async (req, res, next) => {
  try {
    const result = await deliveryService.listAvailableDeliveries({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// GET /api/deliveries/mine  (livreur only)
const listMine = async (req, res, next) => {
  try {
    const items = await deliveryService.listMyDeliveries(req.user._id, {
      status: req.query.status,
    });
    res.status(200).json({ success: true, items });
  } catch (error) {
    next(error);
  }
};

// POST /api/deliveries/:id/accept  (livreur only)
const accept = async (req, res, next) => {
  try {
    const delivery = await deliveryService.acceptDelivery(
      req.params.id,
      req.user._id
    );
    res.status(200).json({ success: true, delivery });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/deliveries/:id/status  (livreur only)
const updateStatus = async (req, res, next) => {
  try {
    const delivery = await deliveryService.updateDeliveryStatus(
      req.params.id,
      req.body.status,
      req.user._id
    );
    res.status(200).json({ success: true, delivery });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/deliveries/:id/position  (livreur only)
const updatePosition = async (req, res, next) => {
  try {
    const delivery = await deliveryService.updatePosition(
      req.params.id,
      req.user._id,
      req.body
    );
    res.status(200).json({ success: true, delivery });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = {
  listAvailable,
  listMine,
  accept,
  updateStatus,
  updatePosition,
};
