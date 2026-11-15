import api from './client';

export const promotionsApi = {
  list: (restaurantId) =>
    api.get(`/restaurants/${restaurantId}/promotions`),
  create: (restaurantId, data) =>
    api.post(`/restaurants/${restaurantId}/promotions`, data),
  update: (promotionId, data) =>
    api.patch(`/promotions/${promotionId}`, data),
  remove: (promotionId) =>
    api.delete(`/promotions/${promotionId}`),
};