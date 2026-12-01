// src/pages/AccesoDenegado.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AccesoDenegado() {
  const location = useLocation();
  const { currentUser, role } = useAuth();
  const requiredRoles = location.state?.requiredRoles || ['ADMIN', 'VENDEDOR'];

  return (
    <div className="container py-5 text-center">
      <div className="card bg-card border-danger border-opacity-50 p-5 mx-auto shadow-lg" style={{ maxWidth: '560px' }}>
        <div className="mb-3">
          <span className="badge bg-danger fs-6 px-3 py-2 text-uppercase">HTTP 403 - Acceso Restringido</span>
        </div>
        <h1 className="h2 brand-font text-light mb-2">NO TIENES PERMISOS PARA ESTA INTERFAZ</h1>
        <p className="text-muted small mb-4">
          Esta sección está protegida mediante control de acceso por roles (RBAC) y tokens JWT.
        </p>

        <div className="bg-surface rounded p-3 border border-secondary border-opacity-25 text-start small mb-4">
          <div className="mb-1">
            <span className="text-muted">Usuario activo:</span>{' '}
            <strong className="text-light">{currentUser?.nombre || 'Visitante'}</strong>
          </div>
          <div className="mb-1">
            <span className="text-muted">Tu rol actual:</span>{' '}
            <span className="badge bg-secondary">{role || 'SIN SESIÓN'}</span>
          </div>
          <div>
            <span className="text-muted">Roles autorizados:</span>{' '}
            {requiredRoles.map(r => (
              <span key={r} className="badge bg-warning text-dark me-1">{r}</span>
            ))}
          </div>
        </div>

        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/menu" className="btn btn-neon px-4 fw-bold">
            Volver a la Tienda
          </Link>
          <Link to="/registro" className="btn btn-outline-secondary px-4">
            Cambiar de Cuenta
          </Link>
        </div>
      </div>
    </div>
  );
}
