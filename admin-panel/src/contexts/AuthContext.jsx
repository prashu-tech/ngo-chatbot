"use client";
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getAuthData, clearAuthData, saveAuthData } from '@/lib/auth';
import api from '@/lib/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const loadUser = async () => {
      console.log('🔄 AuthContext: Loading user...'); // ✅ Debug
      
      const { token, admin } = getAuthData();
      
      console.log('📦 AuthContext: Got from storage:', { 
        hasToken: !!token, 
        hasAdmin: !!admin,
        admin: admin 
      }); // ✅ Debug
      
      if (token && admin) {
        try {
          // ✅ Set user immediately (optimistic)
          setUser(admin);
          console.log('✅ AuthContext: User set from localStorage'); // ✅ Debug
          
          // Verify token is still valid
          console.log('🔍 AuthContext: Verifying token with /admin/auth/me...'); // ✅ Debug
          const response = await api.get('/admin/auth/me');
          
          console.log('✅ AuthContext: Token verified successfully'); // ✅ Debug
          
          // Update with fresh data from server
          setUser(response.data.data);
          saveAuthData(token, response.data.data);
          
        } catch (error) {
          console.error('❌ AuthContext: Token verification failed:', error.response?.status, error.message); // ✅ Debug
          
          // Only clear auth on 401 (token invalid)
          if (error.response?.status === 401) {
            console.log('🔓 AuthContext: Clearing invalid token'); // ✅ Debug
            clearAuthData();
            setUser(null);
            
            // Only redirect if not already on login page
            if (pathname !== '/login') {
              router.push('/login');
            }
          } else {
            // Network error or server error - keep user logged in with cached data
            console.log('⚠️ AuthContext: Network/Server error, keeping cached user'); // ✅ Debug
            setUser(admin);
          }
        }
      } else {
        console.log('❌ AuthContext: No token or admin in localStorage'); // ✅ Debug
        setUser(null);
      }
      
      setLoading(false);
      console.log('✅ AuthContext: Loading complete, user:', user ? 'logged in' : 'not logged in'); // ✅ Debug
    };

    loadUser();
  }, []); // ✅ Empty deps - run once on mount

  const login = (token, admin) => {
    console.log('🔐 AuthContext: Login called with:', { 
      hasToken: !!token, 
      admin 
    }); // ✅ Debug
    
    saveAuthData(token, admin);
    setUser(admin);
    
    console.log('✅ AuthContext: User logged in'); // ✅ Debug
  };

  const logout = () => {
    console.log('🔓 AuthContext: Logout called'); // ✅ Debug
    clearAuthData();
    setUser(null);
    router.push('/login');
  };

  const updateUser = (updatedUserData) => {
    console.log('📝 AuthContext: Updating user with:', updatedUserData); // ✅ Debug
    
    setUser(prev => ({ ...prev, ...updatedUserData }));
    
    const { token } = getAuthData();
    if (token) {
      saveAuthData(token, { ...user, ...updatedUserData });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
