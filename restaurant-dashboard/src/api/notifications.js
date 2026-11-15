import api from './client';

export const notificationsApi = {
  mine: () => api.get('/notifications/mine'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  exportSalesCSV: (restaurantId, days = 30) =>
    api.get(`/stats/restaurants/${restaurantId}/export`, {
      params: { days },
      responseType: 'blob',
    }),
};