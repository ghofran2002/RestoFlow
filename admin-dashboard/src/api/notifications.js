import api from './client';

export const notificationsApi = {
  list: (params) => api.get('/notifications', { params }),
  send: (data) => api.post('/notifications', data),
  getRecipients: () => api.get('/notifications/recipients'),
};