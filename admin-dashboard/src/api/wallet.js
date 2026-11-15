import api from './client';

export const walletApi = {
  listAllRequests: (status) =>
    api.get('/wallet/requests', { params: { status } }),
  approveRequest: (id) => api.patch(`/wallet/requests/${id}/approve`),
  rejectRequest: (id, reason) =>
    api.patch(`/wallet/requests/${id}/reject`, { reason }),
};