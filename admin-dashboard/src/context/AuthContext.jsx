import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [{ user, token }, setSession] = useState(() => {
    const storedToken = localStorage.getItem('restoflow_token');
    const storedUser = localStorage.getItem('restoflow_user');

    if (!storedToken || !storedUser) return { user: null, token: null };

    try {
      return { user: JSON.parse(storedUser), token: storedToken };
    } catch {
      localStorage.removeItem('restoflow_token');
      localStorage.removeItem('restoflow_user');
      return { user: null, token: null };
    }
  });

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('restoflow_token', data.token);
    localStorage.setItem('restoflow_user', JSON.stringify(data.user));
    setSession({ token: data.token, user: data.user });
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('restoflow_token');
    localStorage.removeItem('restoflow_user');
    setSession({ token: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ user, token, loading: false, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// The hook is intentionally colocated with its provider so consumers share one context.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};