import api from './client';

export const ordersApi = {
  list: (params) => api.get('/orders', { params }),
  getOne: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status, note) =>
    api.patch(`/orders/${id}/status`, { status, note }),
  assignLivreur: (id, livreurId) =>
    api.patch(`/orders/${id}/assign-livreur`, { livreurId }),
};