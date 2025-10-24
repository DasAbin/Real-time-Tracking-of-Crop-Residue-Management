import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { toast } from 'react-hot-toast';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      toast.error('Access denied. Insufficient permissions.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  register: (userData: any) =>
    api.post('/auth/register', userData),
  
  getProfile: () =>
    api.get('/auth/me'),
  
  updateProfile: (data: any) =>
    api.put('/auth/profile', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
  
  logout: () =>
    api.post('/auth/logout'),
  
  verifyToken: () =>
    api.post('/auth/verify-token'),
};

// Machines API
export const machinesAPI = {
  getAll: (params?: any) =>
    api.get('/machines', { params }),
  
  getById: (id: string) =>
    api.get(`/machines/${id}`),
  
  update: (id: string, data: any) =>
    api.put(`/machines/${id}`, data),
  
  updateLocation: (id: string, location: { latitude: number; longitude: number; address?: string }) =>
    api.post(`/machines/${id}/location`, location),
  
  updateStatus: (id: string, status: string) =>
    api.post(`/machines/${id}/status`, { status }),
  
  getUsage: (id: string, params?: any) =>
    api.get(`/machines/${id}/usage`, { params }),
  
  getStats: () =>
    api.get('/machines/stats/overview'),
};

// Locations API
export const locationsAPI = {
  getMachines: (params?: any) =>
    api.get('/locations/machines', { params }),
};

// Usage API
export const usageAPI = {
  getAnalytics: (params?: any) =>
    api.get('/usage/analytics', { params }),
};

// CHC API
export const chcAPI = {
  getAll: (params?: any) =>
    api.get('/chc', { params }),
  
  getById: (id: string) =>
    api.get(`/chc/${id}`),
  
  update: (id: string, data: any) =>
    api.put(`/chc/${id}`, data),
};

// Alerts API
export const alertsAPI = {
  getAll: (params?: any) =>
    api.get('/alerts', { params }),
  
  getById: (id: string) =>
    api.get(`/alerts/${id}`),
  
  acknowledge: (id: string, notes?: string) =>
    api.post(`/alerts/${id}/acknowledge`, { notes }),
  
  resolve: (id: string, resolution: string) =>
    api.post(`/alerts/${id}/resolve`, { resolution }),
  
  dismiss: (id: string) =>
    api.post(`/alerts/${id}/dismiss`),
};

// Reports API
export const reportsAPI = {
  getUtilization: (params?: any) =>
    api.get('/reports/utilization', { params }),
  
  downloadCSV: (params?: any) =>
    api.get('/reports/utilization', { 
      params: { ...params, format: 'csv' },
      responseType: 'blob'
    }),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: () =>
    api.get('/analytics/dashboard'),
  
  getUtilizationTrends: (params?: any) =>
    api.get('/analytics/utilization-trends', { params }),
  
  getPerformanceMetrics: (params?: any) =>
    api.get('/analytics/performance-metrics', { params }),
};

export default api;


