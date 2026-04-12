/**
 * API Configuration & Interceptors
 * Centralized API setup
 */

import axios from 'axios';
import { CONFIG } from '@/config/config.js'; 

// Create axios instance
export const apiClient = axios.create({
  baseURL: CONFIG.API.BASE_URL,
  timeout: CONFIG.API.TIMEOUT,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add any auth headers here
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
