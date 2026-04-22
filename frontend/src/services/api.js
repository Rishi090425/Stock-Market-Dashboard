/* ============================================================
   EXPLANATION: api.js is the centralized Axios configuration.
   
   Instead of repeating the base URL and auth headers in every component,
   we create ONE Axios instance here with:
   - baseURL: Points to our Express backend
   - Default headers
   - Request interceptor: Automatically attaches the JWT to every request
   - Response interceptor: Handles 401 errors globally (auto-logout)
   
   Every API call in the app imports this 'api' instance:
   import api from '../services/api';
   api.get('/stocks/quote/AAPL') // becomes http://localhost:5000/api/stocks/quote/AAPL
   ============================================================ */

import axios from 'axios';

// Base URL for all API calls — change this for production
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create a custom Axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ──────────────────────────────────────
// Runs before every request — attaches JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('stockToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────
// Runs after every response — handles 401 errors globally
api.interceptors.response.use(
  (response) => response, // Pass successful responses through unchanged
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and redirect to login
      localStorage.removeItem('stockToken');
      delete api.defaults.headers.common['Authorization'];
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
