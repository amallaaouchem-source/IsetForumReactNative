import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  clearSession, endSession, loadSession, refreshSession, saveSession, setUnauthorizedHandler,
} from '../api/api';
import { loginRequest, logoutRequest } from '../api/authService';

const AuthContext = createContext(null);

const isJwtExpired = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return true;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let output = '';
    for (let i = 0; i < padded.length; i += 4) {
      const b1 = chars.indexOf(padded[i]);
      const b2 = chars.indexOf(padded[i + 1]);
      const b3 = chars.indexOf(padded[i + 2]);
      const b4 = chars.indexOf(padded[i + 3]);

      const c1 = (b1 << 2) | (b2 >> 4);
      output += String.fromCharCode(c1);
      if (padded[i + 2] !== '=' && b3 !== -1) {
        const c2 = ((b2 & 15) << 4) | (b3 >> 2);
        output += String.fromCharCode(c2);
      }
      if (padded[i + 3] !== '=' && b4 !== -1) {
        const c3 = ((b3 & 3) << 6) | b4;
        output += String.fromCharCode(c3);
      }
    }

    const payload = JSON.parse(output);
    if (!Number.isFinite(payload.exp)) return true;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      const refreshToken = await endSession();
      if (refreshToken) await logoutRequest(refreshToken);
    } catch {
      // La session locale est déjà fermée si le serveur est injoignable.
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const { token, user: storedUser } = await loadSession();
        if (isJwtExpired(token)) await refreshSession();
        setUser(storedUser);
      } catch {
        await clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password);
    const { id, fullName, email: userEmail, role } = data?.user ?? data ?? {};
    if (!id || !userEmail) {
      throw new Error('Réponse invalide du serveur.');
    }

    const userData = { id, fullName, email: userEmail, role };
    await saveSession(data, userData);
    setUser(userData);
    return userData;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur d’un AuthProvider.');
  }
  return context;
};

export default AuthContext;
