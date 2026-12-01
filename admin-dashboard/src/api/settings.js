import api from './client';

export const settingsApi = {
  get: () => api.get('/settings/commission'),
  updateCommission: (commissionRate) =>
    api.patch('/settings/commission', { commissionRate }),
};
