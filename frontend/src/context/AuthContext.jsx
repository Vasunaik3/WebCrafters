import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('authToken'));
  const [user, setUser] = useState(() => {
    const storedToken = localStorage.getItem('authToken');
    return storedToken ? jwtDecode(storedToken) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('authToken', token);
      setUser(jwtDecode(token));
    } else {
      localStorage.removeItem('authToken');
      setUser(null);
    }
  }, [token]);

  const login = (newToken) => {
    setToken(newToken);
  };

  const logout = () => {
    setToken(null);
    // Clear AI chat history when user logs out
    localStorage.removeItem('aiChatMessages');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};