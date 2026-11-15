const Restaurant = require('../models/Restaurant');
const { ROLES } = require('../utils/constants');

/**
 * Middleware : Attache restaurantId au req.user pour les restaurant_admin.
 * Empêche un restaurant_admin de voir les données des autres restaurants.
 */
const attachRestaurant = async (req, res, next) => {
  try {
    if (!req.user) return next();

    if (req.user.role === ROLES.RESTAURANT_ADMIN) {
      // Trouver le restaurant de l'utilisateur
      const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
      
      if (!restaurant) {
        return res.status(403).json({
          success: false,
          message: 'Aucun restaurant associé à ce compte',
        });
      }

      // Forcer le restaurantId dans la requête
      req.restaurantId = restaurant._id;

      // Si c'est une requête GET avec query.restaurantId, le forcer
      if (req.query.restaurantId) {
        req.query.restaurantId = restaurant._id.toString();
      }
    } else if (req.user.role === ROLES.ADMIN) {
      // Super admin : peut voir tout
      req.restaurantId = req.query.restaurantId || null;
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { attachRestaurant };