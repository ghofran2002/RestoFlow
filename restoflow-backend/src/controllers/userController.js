const User = require('../models/User');
const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const { ROLES } = require('../utils/constants');

// ─── LIVREURS ─────────────────────────────────────────────────────

// GET /api/users/livreurs
const listLivreurs = async (req, res, next) => {
  try {
    const livreurs = await User.find({ role: ROLES.LIVREUR }).select('-password');
    const livreursWithStats = await Promise.all(
      livreurs.map(async (livreur) => {
        const deliveriesCount = await Delivery.countDocuments({
          livreurId: livreur._id,
          status: 'delivered',
        });
        return { ...livreur.toObject(), deliveriesCount };
      })
    );
    res.status(200).json({ success: true, livreurs: livreursWithStats });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/livreurs
const createLivreur = async (req, res, next) => {
  try {
    const {
      name, email, password, phone,
      cin, address, vehicleType, vehiclePlate,
    } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      const err = new Error('Cet email est déjà utilisé');
      err.statusCode = 400;
      throw err;
    }

    // Vérifier unicité du CIN
    if (cin) {
      const cinExists = await User.findOne({ cin });
      if (cinExists) {
        const err = new Error('Ce CIN est déjà utilisé');
        err.statusCode = 400;
        throw err;
      }
    }

    const livreur = await User.create({
      name, email, password, phone,
      cin, address, vehicleType, vehiclePlate,
      role: ROLES.LIVREUR,
    });

    res.status(201).json({
      success: true,
      livreur: {
        _id: livreur._id,
        name: livreur.name,
        email: livreur.email,
        phone: livreur.phone,
        cin: livreur.cin,
        address: livreur.address,
        vehicleType: livreur.vehicleType,
        vehiclePlate: livreur.vehiclePlate,
        isActive: livreur.isActive,
        isAvailable: livreur.isAvailable,
        role: livreur.role,
      },
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/users/livreurs/:id
const updateLivreur = async (req, res, next) => {
  try {
    const {
      name, phone, isActive,
      cin, address, vehicleType, vehiclePlate, isAvailable,
    } = req.body;

    const livreur = await User.findOne({ _id: req.params.id, role: ROLES.LIVREUR });
    if (!livreur) {
      const err = new Error('Livreur introuvable');
      err.statusCode = 404;
      throw err;
    }

    // Vérifier unicité du CIN (si modifié)
    if (cin && cin !== livreur.cin) {
      const cinExists = await User.findOne({ cin, _id: { $ne: livreur._id } });
      if (cinExists) {
        const err = new Error('Ce CIN est déjà utilisé');
        err.statusCode = 400;
        throw err;
      }
    }

    if (name !== undefined) livreur.name = name;
    if (phone !== undefined) livreur.phone = phone;
    if (isActive !== undefined) livreur.isActive = isActive;
    if (isAvailable !== undefined) livreur.isAvailable = isAvailable;
    if (cin !== undefined) livreur.cin = cin;
    if (address !== undefined) livreur.address = address;
    if (vehicleType !== undefined) livreur.vehicleType = vehicleType;
    if (vehiclePlate !== undefined) livreur.vehiclePlate = vehiclePlate;

    await livreur.save();
    res.status(200).json({ success: true, livreur });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// DELETE /api/users/livreurs/:id
const deleteLivreur = async (req, res, next) => {
  try {
    const livreur = await User.findOne({ _id: req.params.id, role: ROLES.LIVREUR });
    if (!livreur) {
      const err = new Error('Livreur introuvable');
      err.statusCode = 404;
      throw err;
    }
    const activeDeliveries = await Delivery.countDocuments({
      livreurId: livreur._id,
      status: { $in: ['accepted', 'picked_up'] },
    });
    if (activeDeliveries > 0) {
      const err = new Error('Impossible : ce livreur a des livraisons en cours.');
      err.statusCode = 400;
      throw err;
    }
    await livreur.deleteOne();
    res.status(200).json({ success: true, message: 'Livreur supprimé' });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// ─── CLIENTS ──────────────────────────────────────────────────────

// GET /api/users/clients
const listClients = async (req, res, next) => {
  try {
    const { search, isActive, page = 1, limit = 20 } = req.query;

    const query = { role: ROLES.CLIENT };

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [clients, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query),
    ]);

    const clientsWithStats = await Promise.all(
      clients.map(async (client) => {
        const ordersCount = await Order.countDocuments({ clientId: client._id });
        return { ...client.toObject(), ordersCount };
      })
    );

    res.status(200).json({
      success: true,
      clients: clientsWithStats,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/clients/:id
const getClientDetails = async (req, res, next) => {
  try {
    const client = await User.findOne({ _id: req.params.id, role: ROLES.CLIENT }).select('-password');
    if (!client) {
      const err = new Error('Client introuvable');
      err.statusCode = 404;
      throw err;
    }
    const orders = await Order.find({ clientId: client._id })
      .populate('restaurantId', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      client,
      orders,
      ordersCount: await Order.countDocuments({ clientId: client._id }),
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/users/clients/:id/block
const blockClient = async (req, res, next) => {
  try {
    const client = await User.findOneAndUpdate(
      { _id: req.params.id, role: ROLES.CLIENT },
      { isActive: false },
      { new: true }
    ).select('-password');
    if (!client) {
      const err = new Error('Client introuvable');
      err.statusCode = 404;
      throw err;
    }
    res.status(200).json({ success: true, client });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/users/clients/:id/unblock
const unblockClient = async (req, res, next) => {
  try {
    const client = await User.findOneAndUpdate(
      { _id: req.params.id, role: ROLES.CLIENT },
      { isActive: true },
      { new: true }
    ).select('-password');
    if (!client) {
      const err = new Error('Client introuvable');
      err.statusCode = 404;
      throw err;
    }
    res.status(200).json({ success: true, client });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// GET /api/users/livreurs-available
const listAvailableLivreurs = async (req, res, next) => {
  try {
    const livreurs = await User.find({
      role: ROLES.LIVREUR,
      isActive: true,
      isAvailable: true,
    }).select('name email phone vehicleType vehiclePlate cin');

    // Filtrer ceux qui n'ont pas de livraison en cours
    const availableLivreurs = [];
    for (const l of livreurs) {
      const activeCount = await Delivery.countDocuments({
        livreurId: l._id,
        status: { $in: ['accepted', 'picked_up'] },
      });
      if (activeCount === 0) {
        availableLivreurs.push(l);
      }
    }

    res.status(200).json({ success: true, livreurs: availableLivreurs });
  } catch (error) {
    next(error);
  }
};
// PATCH /api/users/livreurs/me — livreur modifie son propre profil
const updateMyLivreurProfile = async (req, res, next) => {
  try {
    const {
      name, phone, vehicleType, vehiclePlate, address, isAvailable,
    } = req.body;

    const livreur = await User.findById(req.user._id);
    if (!livreur) {
      const err = new Error('Livreur introuvable');
      err.statusCode = 404;
      throw err;
    }

    if (name !== undefined && name.trim().length >= 2) {
      livreur.name = name.trim();
    }
    if (phone !== undefined) {
      livreur.phone = phone && phone.trim() !== '' ? phone.trim() : null;
    }
    if (vehicleType !== undefined) {
      livreur.vehicleType = vehicleType || null;
    }
    if (vehiclePlate !== undefined) {
      livreur.vehiclePlate = vehiclePlate || null;
    }
    if (address !== undefined) {
      livreur.address = address;
    }
    if (isAvailable !== undefined) {
      livreur.isAvailable = isAvailable;
    }

    await livreur.save();

    res.status(200).json({
      success: true,
      user: {
        id: livreur._id,
        name: livreur.name,
        email: livreur.email,
        role: livreur.role,
        phone: livreur.phone,
        cin: livreur.cin,
        vehicleType: livreur.vehicleType,
        vehiclePlate: livreur.vehiclePlate,
        address: livreur.address,
        isAvailable: livreur.isAvailable,
      },
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// PATCH /api/users/:id/password (admin uniquement)
const resetPassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('+password');
    if (!user) {
      const err = new Error('Utilisateur introuvable');
      err.statusCode = 404;
      throw err;
    }

    user.password = req.body.password;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Mot de passe réinitialisé',
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = {
  listLivreurs, createLivreur, updateLivreur, deleteLivreur,
  listClients, getClientDetails, blockClient, unblockClient,
  listAvailableLivreurs, // 🆕
  updateMyLivreurProfile, // 🆕
  resetPassword,
};