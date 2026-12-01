// src/context/AuthContext.jsx
// Gestión segura de sesiones JWT en Frontend con validación real contra Spring Boot (/api/v1/auth/me)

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
      // Verifica firma, vigencia y rol real desde el backend Spring Boot (persistencia segura ante F5)
      const usuario = await apiRequest('/api/v1/auth/me');
      setCurrentUser(usuario);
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

  const login = async (identificador, clave) => {
    try {
      const data = await apiRequest('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identificador, clave })
      }, false);

      saveStoredTokens(data.accessToken, data.refreshToken);
      setCurrentUser(data.usuario);
      return { success: true, user: data.usuario };
    } catch (e) {
      return {
        success: false,
        message: e.message || 'RUT/correo o contraseña incorrectos.'
      };
    }
  };

  const register = async (userData) => {
    try {
      const data = await apiRequest('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      }, false);

      saveStoredTokens(data.accessToken, data.refreshToken);
      setCurrentUser(data.usuario);
      return { success: true, user: data.usuario };
    } catch (e) {
      return {
        success: false,
        message: e.message || 'Error al registrar usuario.'
      };
    }
  };

  const logout = () => {
    clearStoredTokens();
    setCurrentUser(null);
  };

  const role = currentUser?.rol || null;
  const isAdmin = role === 'ADMIN';
  const isVendedor = role === 'VENDEDOR';
  const isCliente = role === 'CLIENTE';
  const canAccessPanel = isAdmin || isVendedor;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        loadingAuth,
        login,
        logout,
        register,
        refreshSession: hydrateSession,
        isAuthenticated: !!currentUser,
        isAdmin,
        isVendedor,
        isCliente,
        canAccessPanel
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
