import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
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
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || 'Something went wrong';

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action');
    } else {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  sendOTP: (data) => api.post('/auth/send-otp', data),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
};

// User APIs
export const userAPI = {
  getAllUsers: (params) => api.get('/users/all', { params }),
  getPendingUsers: () => api.get('/users/pending'),
  getChannelPartners: () => api.get('/users/channel-partners'),
  getStaffMembers: () => api.get('/users/staff'),
  approveUser: (userId) => api.put(`/users/approve/${userId}`),
  rejectUser: (userId) => api.put(`/users/reject/${userId}`),
  updateProfile: (data) => api.put('/users/profile', data),
};

// Property APIs
export const propertyAPI = {
  createProperty: (data) => api.post('/properties', data),
  getAllProperties: (params) => api.get('/properties', { params }),
  getAvailableProperties: () => api.get('/properties/available'),
  getProjectNames: () => api.get('/properties/projects'),
  getPropertiesByProject: (projectName) => api.get(`/properties/project/${encodeURIComponent(projectName)}`), // NEW
  getPropertyById: (id) => api.get(`/properties/${id}`),
  updateProperty: (id, data) => api.put(`/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/properties/${id}`),
};

// Booking APIs
export const bookingAPI = {
  createBooking: (data) => api.post('/bookings', data),
  getAllBookings: (params) => api.get('/bookings', { params }),
  getBookingStats: () => api.get('/bookings/stats'),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  updateBooking: (id, data) => api.put(`/bookings/${id}`, data),
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
  approveBooking: (id) => api.put(`/bookings/${id}/approve`),
};

// Payment APIs
export const paymentAPI = {
  createPayment: (data) => api.post('/payments', data),
  getBookingPayments: (bookingId) => api.get(`/payments/booking/${bookingId}`),
  getAllPayments: (params) => api.get('/payments', { params }),
};

export default api;