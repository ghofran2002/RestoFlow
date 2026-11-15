import api from './client';

export const pointsApi = {
  // Récupérer le wallet et les mouvements d'un restaurant
  getWallet: (restaurantId) => api.get(`/restaurants/${restaurantId}/wallet`),
  
  // Créditer des points (admin seulement)
  creditPoints: (restaurantId, amount, note) => 
    api.post(`/restaurants/${restaurantId}/wallet/credit`, { amount, note }),
};