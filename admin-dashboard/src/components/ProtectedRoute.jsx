import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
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

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold text-red-600">Accès refusé</h1>
        <p className="text-gray-600">
          Cette application est réservée aux administrateurs.
        </p>
        <p className="text-sm text-gray-500">
          Votre rôle : <strong>{user.role}</strong>
        </p>
        <p className="text-sm text-gray-500 mt-4">
          Si vous êtes un propriétaire de restaurant, utilisez l'application{' '}
          <strong>Restaurant Dashboard</strong> (port 5174).
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;