const orderService = require('../services/orderService');

// POST /api/orders  (client only)
const createOrder = async (req, res, next) => {
  try {
    const order = await orderService.createOrder(req.body, req.user._id);
    res.status(201).json({ success: true, order });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/orders
const listOrders = async (req, res, next) => {
  try {
    const result = await orderService.listOrders({
      requester: req.user,
      status: req.query.status,
      search: req.query.search, // 🔥 Ajouté
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
const getOrder = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user);
    res.status(200).json({ success: true, order });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/orders/:id/status
const updateStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const order = await orderService.updateOrderStatus(
      req.params.id,
      status,
      req.user,
      note
    );
    res.status(200).json({ success: true, order });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/orders/:id/assign-livreur
const assignLivreur = async (req, res, next) => {
  try {
    const { livreurId } = req.body;
    if (!livreurId) {
      const err = new Error('livreurId requis');
      err.statusCode = 400;
      throw err;
    }

    const delivery = await orderService.assignLivreur(
      req.params.id,
      livreurId,
      req.user
    );

    res.status(200).json({ success: true, delivery });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
module.exports = {
  createOrder, listOrders, getOrder, updateStatus,
  assignLivreur, // 🆕
};