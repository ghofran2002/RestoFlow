import api from './client';

export const paymentsApi = {
  list: (params) => api.get('/payments', { params }),
  stats: () => api.get('/payments/stats'),
};