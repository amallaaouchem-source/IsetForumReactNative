import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { TOKEN_KEY, setUnauthorizedHandler } from '../api/api';
import { loginRequest, logoutRequest } from '../api/authService';

const USER_KEY = 'iset_forum_user';

const AuthContext = createContext(null);


const isJwtExpired = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;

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
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch {
      // Ignorer les erreurs de suppression si les clés n'existent pas
    }
    setUser(null);
  }, []);

  // Déconnexion côté serveur (révocation du JWT) puis nettoyage local sécurisé
  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Même si le serveur est injoignable ou le token déjà expiré, on nettoie la session locale
    } finally {
      await clearSession();
    }
  }, [clearSession]);

  // Enregistre le gestionnaire 401 dans Axios pour déconnecter si le token expire côté serveur
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // Restauration de la session au démarrage depuis SecureStore
  
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
        const storedUser = await SecureStore.getItemAsync(USER_KEY);

        if (!storedToken || !storedUser || isJwtExpired(storedToken)) {
          await clearSession();
          return;
        }

        const parsedUser = JSON.parse(storedUser);
        if (parsedUser && parsedUser.id && parsedUser.email) {
          setUser(parsedUser);
        } else {
          await clearSession();
        }
      } catch {
        await clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password);

    if (!data?.token) {
      throw new Error('Réponse invalide du serveur : jeton manquant.');
    }

    const userData = {
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    };

    // Stockage sécurisé du JWT et des informations publiques de session (jamais le mot de passe)
    await SecureStore.setItemAsync(TOKEN_KEY, data.token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(userData));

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
