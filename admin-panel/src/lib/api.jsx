import axios from 'axios';
import { getAuthData, clearAuthData } from './auth'; // ✅ Import auth helpers

// Backend API URL - change this when deploying
const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured!");
}

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL, 
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ FIXED: Add token to every request automatically
api.interceptors.request.use(
  (config) => {
    // ✅ Use getAuthData helper instead of direct localStorage
    const { token } = getAuthData();
    
    console.log('📤 API Request:', config.method?.toUpperCase(), config.url); // Debug
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token added to request'); // Debug
    } else {
      console.log('⚠️ No token found in localStorage'); // Debug
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// ✅ FIXED: Handle response errors globally
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.config.url, response.status); // Debug
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.config?.url, error.response?.status); // Debug
    
    // If token expired or invalid, redirect to login
    if (error.response?.status === 401) {
      console.log('🔓 401 Error: Clearing auth'); // Debug
      
      // ✅ IMPORTANT: Don't clear auth during login attempt
      if (!error.config?.url?.includes('/admin/auth/login')) {
        clearAuthData(); // ✅ Use helper function
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
