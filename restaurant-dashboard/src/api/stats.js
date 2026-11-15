import api from './client';

export const statsApi = {
  restaurantStats: (id) => api.get(`/stats/restaurants/${id}`),
  dailySales: (id, days = 30) =>
    api.get(`/stats/restaurants/${id}/daily-sales`, { params: { days } }),
  monthlySales: (id, months = 12) =>
    api.get(`/stats/restaurants/${id}/monthly-sales`, { params: { months } }),
  statusBreakdown: (id) =>
    api.get(`/stats/restaurants/${id}/status-breakdown`),
  clientsCount: (id) =>
    api.get(`/stats/restaurants/${id}/clients-count`),
  restaurantClients: (id) =>
    api.get(`/stats/restaurants/${id}/clients`),
  restaurantClientDetails: (id, clientId) =>
    api.get(`/stats/restaurants/${id}/clients/${clientId}`),
};