import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject({
      message,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

// Package API calls
export const packageAPI = {
  // Get all packages
  getAll: () => api.get('/packages'),
  
  // Get single package by ID
  getById: (id) => api.get(`/packages/${id}`),
  
  // Calculate cost for booking
  calculateCost: (data) => api.post('/packages/calculate-cost', data),
};

// Booking API calls
export const bookingAPI = {
  // Create new booking
  create: (data) => api.post('/bookings', data),
  
  // Get booking by ID
  getById: (id) => api.get(`/bookings/${id}`),
  
  // Get user bookings
  getUserBookings: (userId, params = {}) => api.get(`/bookings/user/${userId}`, { params }),
  
  // Cancel booking
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
};

// Authentication API calls
export const authAPI = {
  // Login user
  login: (data) => api.post('/auth/login', data),
  
  // Register user
  register: (data) => api.post('/auth/register', data),
  
  // Get current user profile
  getProfile: () => api.get('/auth/me'),
  
  // Update user profile
  updateProfile: (data) => api.put('/auth/profile', data),
  
  // Change password
  changePassword: (data) => api.put('/auth/change-password', data),
  
  // Logout (client-side mainly)
  logout: () => api.post('/auth/logout'),
};

// Admin API calls
export const adminAPI = {
  getBookings: (params = {}) => api.get('/admin/bookings', { params }),
  
  // Approve a booking
  approveBooking: (bookingId, adminNotes = '') => 
    api.put(`/admin/bookings/${bookingId}/approve`, { adminNotes }),
  
  // Reject a booking
  rejectBooking: (bookingId, data) => 
    api.put(`/admin/bookings/${bookingId}/reject`, data),
  
  // Get dashboard statistics
  getDashboard: () => api.get('/admin/dashboard'),
  
  // Package management
  createPackage: (data) => api.post('/admin/packages', data),
  updatePackage: (id, data) => api.put(`/admin/packages/${id}`, data),
  deletePackage: (id) => api.delete(`/admin/packages/${id}`),
  
  // Legacy nested structure for backward compatibility
  packages: {
    getAll: (params = {}) => api.get('/admin/packages', { params }),
    create: (data) => api.post('/admin/packages', data),
    update: (id, data) => api.put(`/admin/packages/${id}`, data),
    delete: (id) => api.delete(`/admin/packages/${id}`),
  },
  
  bookings: {
    getAll: (params = {}) => api.get('/admin/bookings', { params }),
    approve: (id, data = {}) => api.put(`/admin/bookings/${id}/approve`, data),
    reject: (id, data) => api.put(`/admin/bookings/${id}/reject`, data),
  },
  
  dashboard: () => api.get('/admin/dashboard'),
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;
