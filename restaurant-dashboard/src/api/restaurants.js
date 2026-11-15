import api from './client';

export const restaurantsApi = {
  getMyRestaurant: async () => {
    const { data } = await api.get('/restaurants');
    return data.items?.[0] || null;
  },
  update: (id, data) => api.patch(`/restaurants/${id}`, data),
  updateProfile: (id, data) => api.patch(`/restaurants/${id}/profile`, data),
  getWallet: (id) => api.get(`/restaurants/${id}/wallet`),
};