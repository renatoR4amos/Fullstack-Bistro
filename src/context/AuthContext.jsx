// src/context/AuthContext.jsx
// Sesión JWT exclusiva para el Dashboard del Administrador (la carta pública no requiere cuentas)

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getStoredTokens, saveStoredTokens, clearStoredTokens } from '../services/apiClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const hydrateSession = useCallback(async () => {
    const tokens = getStoredTokens();
    if (!tokens?.accessToken) {
      setCurrentUser(null);
      setLoadingAuth(false);
      return;
    }

    try {
      const admin = await apiRequest('/api/v1/auth/me');
      setCurrentUser(admin);
    } catch {
      clearStoredTokens();
      setCurrentUser(null);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  // Ingreso sencillo al dashboard solo con contraseña administrativa
  const login = async (clave) => {
    try {
      const data = await apiRequest('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ clave })
      }, false);

      saveStoredTokens(data.accessToken, data.refreshToken);
      setCurrentUser(data.usuario);
      return { success: true, user: data.usuario };
    } catch (e) {
      return {
        success: false,
        message: e.message || 'Contraseña administrativa incorrecta.'
      };
    }
  };

  const logout = () => {
    clearStoredTokens();
    setCurrentUser(null);
  };

  const isAdmin = currentUser?.rol === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loadingAuth,
        login,
        logout,
        refreshSession: hydrateSession,
        isAuthenticated: isAdmin,
        isAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}
