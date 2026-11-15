import api from './client';

export const statsApi = {
  dashboard: (period = 'all') => api.get('/stats/dashboard', { params: { period } }),
  ordersPerDay: (days = 30) => api.get('/stats/orders-per-day', { params: { days } }),
  revenuePerMonth: (months = 12) => api.get('/stats/revenue-per-month', { params: { months } }),
  customerGrowth: (months = 12) => api.get('/stats/customer-growth', { params: { months } }),
  topRestaurants: (limit = 5) => api.get('/stats/top-restaurants', { params: { limit } }),
  topProducts: (limit = 5) => api.get('/stats/top-products', { params: { limit } }),
  deliveries: () => api.get('/stats/deliveries'),
  
  // 🔥 Cette ligne manquait
  restaurantStats: (id) => api.get(`/stats/restaurants/${id}`),
};