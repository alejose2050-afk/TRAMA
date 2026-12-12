// Protege las páginas internas redirigiendo al login si el usuario no ha iniciado sesión.

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="trama-container" style={{ padding: '48px 20px', textAlign: 'center' }}>
        Cargando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
