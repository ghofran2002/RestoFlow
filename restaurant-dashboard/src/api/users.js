import api from './client';

export const usersApi = {
  listAvailableLivreurs: () => api.get('/users/livreurs-available'),
};