import axios from 'axios';

// Default backend URL
const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Initialize the API URL from localStorage, or fall back to default
export const getApiBaseUrl = () => {
  return localStorage.getItem('pixel_pipers_api_url') || DEFAULT_API_URL;
};

export const setApiBaseUrl = (url) => {
  localStorage.setItem('pixel_pipers_api_url', url);
};

// Create axios instance
const api = axios.create({
  baseURL: getApiBaseUrl(),
});

// Update baseURL dynamically when settings change
export const updateApiInstanceBaseUrl = () => {
  api.defaults.baseURL = getApiBaseUrl();
};

// Request interceptor to add Authorization token
api.interceptors.request.use(
  (config) => {
    // Dynamic base URL check per request
    config.baseURL = getApiBaseUrl();
    
    const token = localStorage.getItem('pixel_pipers_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (username, password) => {
    const response = await api.post('/api/v1/auth/login', { username, password });
    if (response.data && response.data.token) {
      localStorage.setItem('pixel_pipers_token', response.data.token);
    }
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('pixel_pipers_token');
  },
  isAuthenticated: () => {
    return !!localStorage.getItem('pixel_pipers_token');
  }
};

export const detectionService = {
  detect: async (formData) => {
    const response = await api.post('/api/v1/detect', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export const correctionService = {
  submitCorrections: async (data) => {
    const response = await api.post('/api/v1/corrections', data, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  },
};

export default api;
