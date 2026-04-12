// Authentication helper functions

// Save authentication data to localStorage
export const saveAuthData = (token, admin) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
    localStorage.setItem('admin', JSON.stringify(admin));
  }
};

// Get authentication data from localStorage
export const getAuthData = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    const adminStr = localStorage.getItem('admin');
    const admin = adminStr ? JSON.parse(adminStr) : null;
    
    return { token, admin };
  }
  return { token: null, admin: null };
};

// Clear authentication data from localStorage
export const clearAuthData = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const { token } = getAuthData();
  return !!token;
};

// Get auth token only
export const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};
