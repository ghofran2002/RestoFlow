import api from './client';

export const clientsApi = {
  list: (params) => api.get('/users/clients', { params }),
  getDetails: (id) => api.get(`/users/clients/${id}`),
  block: (id) => api.patch(`/users/clients/${id}/block`),
  unblock: (id) => api.patch(`/users/clients/${id}/unblock`),
};