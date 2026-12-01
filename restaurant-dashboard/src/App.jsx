
import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import Orders from './pages/Orders';
import Clients from './pages/Clients';
import Profile from './pages/Profile';
import Wallet from './pages/Wallet';
import Promotions from './pages/Promotions';
import Notifications from './pages/Notifications';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

const App = () => {

  useEffect(() => {
    const updateTitle = () => {
      const restaurantName =
        localStorage.getItem('restaurantName') || 'Restaurant';

      document.title = restaurantName;
    };

    updateTitle();

    window.addEventListener('storage', updateTitle);

    return () => window.removeEventListener('storage', updateTitle);
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/promotions" element={<Promotions />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
