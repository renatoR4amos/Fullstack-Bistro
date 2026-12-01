// src/components/ProtectedRoute.jsx
// Guard de rutas basado en autenticacion JWT y roles (ADMIN, VENDEDOR, CLIENTE)

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, loadingAuth } = useAuth();
  const location = useLocation();

  if (loadingAuth) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Verificando sesión JWT...</span>
        </div>
        <p className="text-muted small mt-3">Validando sesión con el servidor...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/registro" state={{ from: location.pathname, authRequired: true }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/acceso-denegado" state={{ requiredRoles: allowedRoles, userRole: role, from: location.pathname }} replace />;
  }

  return children;
}
