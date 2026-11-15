import api from './client';

export const walletApi = {
  createRequest: (data) => api.post('/wallet/requests', data),
  listMyRequests: (restaurantId) =>
    api.get('/wallet/requests/mine', { params: { restaurantId } }),
};