import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Charger session depuis localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('restoflow_token');
    const storedUser = localStorage.getItem('restoflow_user');

    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        // 🔥 SÉCURITÉ : Refuser si ce n'est pas un restaurant_admin
        if (parsed.role === 'restaurant_admin') {
          setToken(storedToken);
          setUser(parsed);
        } else {
          localStorage.removeItem('restoflow_token');
          localStorage.removeItem('restoflow_user');
        }
      } catch {
        localStorage.removeItem('restoflow_token');
        localStorage.removeItem('restoflow_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });

    // 🔥 SÉCURITÉ : Rejeter si ce n'est pas un restaurant_admin
    if (data.user.role !== 'restaurant_admin') {
      throw new Error('Ce compte n\'est pas un compte restaurant. Utilisez l\'application Admin.');
    }

    localStorage.setItem('restoflow_token', data.token);
    localStorage.setItem('restoflow_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('restoflow_token');
    localStorage.removeItem('restoflow_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};