import api from './client';

export const restaurantsApi = {
  list: (params) => api.get('/restaurants', { params }),
  getOne: (id) => api.get(`/restaurants/${id}`),
  getMyRestaurant: (id) => api.get(`/restaurants/${id}`),
  create: (data) => api.post('/restaurants', data),
  update: (id, data) => api.patch(`/restaurants/${id}`, data),
  delete: (id) => api.delete(`/restaurants/${id}`),
  changeStatus: (id, status) =>
    api.patch(`/restaurants/${id}/status`, { status }),
  getWallet: (id) => api.get(`/restaurants/${id}/wallet`),
  creditWallet: (id, amount, note) =>
    api.post(`/restaurants/${id}/wallet/credit`, { amount, note }),
};
