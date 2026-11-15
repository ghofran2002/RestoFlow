module.exports = {
  ROLES: {
    ADMIN: 'admin',
    RESTAURANT_ADMIN: 'restaurant_admin',
    CLIENT: 'client',
    LIVREUR: 'livreur',
  },

  RESTAURANT_STATUS: {
    PENDING: 'pending',
    ACTIVE: 'active',
    PAUSED: 'paused',
    REJECTED: 'rejected',
    BLOCKED: 'blocked',
  },

  ORDER_STATUS: {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    PREPARING: 'preparing',
    READY: 'ready',
    IN_DELIVERY: 'in_delivery',
    DELIVERED: 'delivered',
    REFUSED: 'refused',
    CANCELLED: 'cancelled',
  },

  DELIVERY_STATUS: {
    AVAILABLE: 'available',   // waiting for a livreur to accept
    ACCEPTED: 'accepted',     // livreur picked it up
    PICKED_UP: 'picked_up',   // left the restaurant
    DELIVERED: 'delivered',   // done
    CANCELLED: 'cancelled',   // fallback
  },

  PAYMENT_STATUS: {
    PENDING: 'pending',
    PAID: 'paid',
    FAILED: 'failed',
    COD: 'cod',
  },

  // Business rules
  POINTS_PER_ORDER: 1,   // RG-05: how many points an accepted order consumes
};