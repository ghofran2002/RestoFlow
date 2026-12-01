import api from './client';

export const usersApi = {
  listLivreurs: () => api.get('/users/livreurs'),
  createLivreur: (data) => api.post('/users/livreurs', data),
  updateLivreur: (id, data) => api.patch(`/users/livreurs/${id}`, data),
  deleteLivreur: (id) => api.delete(`/users/livreurs/${id}`),
  resetPassword: (id, password) => api.patch(`/users/${id}/password`, { password }),
};