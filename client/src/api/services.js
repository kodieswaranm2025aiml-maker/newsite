import api from './client.js';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  login: (body) => data(api.post('/auth/login', body)),
  register: (body) => data(api.post('/auth/register', body)),
  me: () => data(api.get('/auth/me')),
  updateProfile: (body) => data(api.put('/auth/profile', body)),
  changePassword: (body) => data(api.put('/auth/change-password', body)),
  forgotPassword: (email) => data(api.post('/auth/forgot-password', { email })),
  resetPassword: (token, password) => data(api.post(`/auth/reset-password/${token}`, { password })),
};

export const foodApi = {
  list: (params) => data(api.get('/foods', { params })),
  home: () => data(api.get('/foods/home')),
  categories: () => data(api.get('/foods/categories')),
  get: (id) => data(api.get(`/foods/${id}`)),
  create: (formData) => data(api.post('/foods', formData)),
  update: (id, formData) => data(api.put(`/foods/${id}`, formData)),
  setAvailability: (id, availability) => data(api.patch(`/foods/${id}/availability`, { availability })),
  remove: (id) => data(api.delete(`/foods/${id}`)),
};

export const cartApi = {
  get: () => data(api.get('/cart')),
  add: (foodId, quantity = 1) => data(api.post('/cart', { foodId, quantity })),
  addMany: (items) => data(api.post('/cart/bulk', { items })),
  update: (foodId, quantity) => data(api.patch(`/cart/${foodId}`, { quantity })),
  remove: (foodId) => data(api.delete(`/cart/${foodId}`)),
  clear: () => data(api.delete('/cart')),
};

export const orderApi = {
  place: (body) => data(api.post('/orders', body)),
  mine: (params) => data(api.get('/orders/my', { params })),
  get: (id) => data(api.get(`/orders/${id}`)),
  completeDemoPayment: (id) => data(api.post(`/orders/${id}/demo-payment`)),
  cancel: (id) => data(api.patch(`/orders/${id}/cancel`)),
  reorder: (id) => data(api.post(`/orders/${id}/reorder`)),
};

export const adminApi = {
  stats: () => data(api.get('/admin/stats')),
  analytics: (range) => data(api.get('/admin/analytics', { params: { range } })),
  orders: (params) => data(api.get('/admin/orders', { params })),
  order: (id) => data(api.get(`/admin/orders/${id}`)),
  setStatus: (id, status, reason) => data(api.patch(`/admin/orders/${id}/status`, { status, reason })),
  users: (params) => data(api.get('/admin/users', { params })),
};

export const recommendApi = {
  get: (budget, preference) => data(api.get('/recommendations', { params: { budget, preference } })),
};
