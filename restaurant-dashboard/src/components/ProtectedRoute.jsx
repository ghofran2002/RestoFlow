import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Déjà vérifié par AuthContext.login(), mais ceinture + bretelles
  if (user.role !== 'restaurant_admin') {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold text-red-600">Accès refusé</h1>
        <p className="text-gray-600">
          Cette application est réservée aux propriétaires de restaurant.
        </p>
        <p className="text-sm text-gray-500">
          Si vous êtes administrateur, utilisez <strong>Admin Dashboard</strong> (port 5173).
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;