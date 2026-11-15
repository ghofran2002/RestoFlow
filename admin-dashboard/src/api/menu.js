import api from './client';

export const menuApi = {
  // Categories
  listCategories: (restaurantId) =>
    api.get(`/restaurants/${restaurantId}/categories`),
  createCategory: (restaurantId, data) =>
    api.post(`/restaurants/${restaurantId}/categories`, data),
  updateCategory: (restaurantId, categoryId, data) =>
    api.patch(`/restaurants/${restaurantId}/categories/${categoryId}`, data),
  deleteCategory: (restaurantId, categoryId) =>
    api.delete(`/restaurants/${restaurantId}/categories/${categoryId}`),

  // Products
  listProducts: (restaurantId, params) =>
    api.get(`/restaurants/${restaurantId}/products`, { params }),
  createProduct: (restaurantId, data) =>
    api.post(`/restaurants/${restaurantId}/products`, data),
  updateProduct: (restaurantId, productId, data) =>
    api.patch(`/restaurants/${restaurantId}/products/${productId}`, data),
  deleteProduct: (restaurantId, productId) =>
    api.delete(`/restaurants/${restaurantId}/products/${productId}`),
  toggleAvailability: (restaurantId, productId, isAvailable) =>
    api.patch(`/restaurants/${restaurantId}/products/${productId}/availability`, {
      isAvailable,
    }),
};