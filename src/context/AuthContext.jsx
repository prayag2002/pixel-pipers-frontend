import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService, getApiBaseUrl, setApiBaseUrl, updateApiInstanceBaseUrl } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('pixel_pipers_token'));
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());

  useEffect(() => {
    setIsAuthenticated(!!token);
  }, [token]);

  const login = async (username, password) => {
    try {
      const data = await authService.login(username, password);
      if (data && data.token) {
        setToken(data.token);
        return { success: true };
      }
      return { success: false, message: 'Invalid response from server' };
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Failed to connect to backend';
      return { success: false, message };
    }
  };

  const logout = () => {
    authService.logout();
    setToken(null);
  };

  const updateApiUrl = (newUrl) => {
    setApiBaseUrl(newUrl);
    setApiUrl(newUrl);
    updateApiInstanceBaseUrl();
  };

  return (
    <AuthContext.Provider value={{
      token,
      apiUrl,
      isAuthenticated,
      login,
      logout,
      updateApiUrl
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
