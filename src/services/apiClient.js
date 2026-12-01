// src/services/apiClient.js
// Cliente HTTP REST centralizado con inyeccion JWT y renovacion automatica de tokens

const env = (typeof import.meta !== 'undefined' && import.meta.env)
  ? import.meta.env
  : (typeof process !== 'undefined' && process.env ? process.env : {});

export const API_BASE_URL = (env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'bistro_jwt_tokens_v3';

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoredTokens(accessToken, refreshToken) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({ accessToken, refreshToken }));
  } catch (e) {
    console.error('Error guardando tokens JWT:', e);
  }
}

export function clearStoredTokens() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // noop
  }
}

let refreshPromise = null;

async function tryRefreshToken() {
  const tokens = getStoredTokens();
  if (!tokens?.refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refreshToken })
    })
      .then(async (res) => {
        if (!res.ok) {
          clearStoredTokens();
          return null;
        }
        const data = await res.json();
        saveStoredTokens(data.accessToken, data.refreshToken);
        return data;
      })
      .catch(() => {
        clearStoredTokens();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function apiRequest(path, options = {}, retryOn401 = true) {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const tokens = getStoredTokens();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (tokens?.accessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${tokens.accessToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  // Si el accessToken expiro (401), intentar renovarlo con refreshToken automaticamente
  if (response.status === 401 && retryOn401 && tokens?.refreshToken && !path.includes('/auth/')) {
    const refreshed = await tryRefreshToken();
    if (refreshed?.accessToken) {
      return apiRequest(path, options, false);
    }
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const err = new Error(data?.message || `Error HTTP ${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
