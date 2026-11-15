import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Restaurants from './pages/Restaurants';
import Clients from './pages/Clients';
import Livreurs from './pages/Livreurs';
import Orders from './pages/Orders';
import Points from './pages/Points';
import Payments from './pages/Payments';
import Notifications from './pages/Notifications';
import Analytics from './pages/Analytics';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import WalletRequests from './pages/WalletRequests';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/livreurs" element={<Livreurs />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/points" element={<Points />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/wallet-requests" element={<WalletRequests />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;