// src/api/services.js  —  All API calls in one place
import api from './client';

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       data  => api.post('/auth/register', data),
  login:          data  => api.post('/auth/login', data),
  logout:         ()    => api.post('/auth/logout'),
  getMe:          ()    => api.get('/auth/me'),
  updateProfile:  data  => api.put('/auth/update-profile', data),
  changePassword: data  => api.put('/auth/change-password', data),
  forgotPassword: email => api.post('/auth/forgot-password', { email }),
  resetPassword:  (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
};

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
export const productAPI = {
  getAll:    params => api.get('/products', { params }),
  getById:   id     => api.get(`/products/${id}`),
  suggest:   q      => api.get('/products/search/suggest', { params: { q } }),
  getBrands: ()     => api.get('/products/brand/list'),
  create:    data   => api.post('/products', data),
  update:    (id, data) => api.put(`/products/${id}`, data),
  delete:    id     => api.delete(`/products/${id}`),
};

// ── CATEGORIES ────────────────────────────────────────────────────────────────
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getById: id => api.get(`/categories/${id}`),
};

// ── CART ──────────────────────────────────────────────────────────────────────
export const cartAPI = {
  get:          ()              => api.get('/cart'),
  add:          (productId, qty, variant) => api.post('/cart/add', { productId, qty, variant }),
  updateItem:   (itemId, qty)   => api.put(`/cart/item/${itemId}`, { qty }),
  removeItem:   itemId          => api.delete(`/cart/item/${itemId}`),
  clear:        ()              => api.delete('/cart/clear'),
  saveForLater: itemId          => api.post(`/cart/save-later/${itemId}`),
  moveToCart:   savedId         => api.post(`/cart/move-to-cart/${savedId}`),
};

// ── WISHLIST ──────────────────────────────────────────────────────────────────
export const wishlistAPI = {
  get:    ()          => api.get('/wishlist'),
  toggle: productId   => api.post('/wishlist/toggle', { productId }),
};

// ── ORDERS ────────────────────────────────────────────────────────────────────
export const orderAPI = {
  create:         data   => api.post('/orders', data),
  getMyOrders:    params => api.get('/orders/my', { params }),
  getById:        id     => api.get(`/orders/${id}`),
  cancel:         (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
  // Admin
  getAll:         params => api.get('/orders/admin/all', { params }),
  updateStatus:   (id, data)   => api.put(`/orders/${id}/status`, data),
};

// ── REVIEWS ───────────────────────────────────────────────────────────────────
export const reviewAPI = {
  getByProduct: (productId, params) => api.get(`/reviews/${productId}`, { params }),
  create:       (productId, data)   => api.post(`/reviews/${productId}`, data),
  markHelpful:  reviewId            => api.put(`/reviews/${reviewId}/helpful`),
};

// ── COUPONS ───────────────────────────────────────────────────────────────────
export const couponAPI = {
  getActive: ()             => api.get('/coupons'),
  validate:  (code, total)  => api.post('/coupons/validate', { code, orderTotal: total }),
};

// ── ADDRESSES ─────────────────────────────────────────────────────────────────
export const addressAPI = {
  getAll:  ()          => api.get('/addresses'),
  add:     data        => api.post('/addresses', data),
  update:  (id, data)  => api.put(`/addresses/${id}`, data),
  delete:  id          => api.delete(`/addresses/${id}`),
};

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
export const notifAPI = {
  getAll:   params => api.get('/notifications', { params }),
  markRead: id     => api.put(`/notifications/${id}/read`),
};

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
export const paymentAPI = {
  createIntent: amount => api.post('/payments/create-intent', { amount }),
};

// ── UPLOADS ───────────────────────────────────────────────────────────────────
export const uploadAPI = {
  image:  formData => api.post('/uploads/image',  formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  images: formData => api.post('/uploads/images', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};
