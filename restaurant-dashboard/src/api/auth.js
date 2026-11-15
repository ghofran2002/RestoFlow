import api from './client';

export const authApi = {
  me: () => api.get('/auth/me'),
};