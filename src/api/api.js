import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// URL centralisée du backend Spring Boot  
export const API_URL = 'http://192.168.100.6:8081';

// Clé unique utilisée dans SecureStore pour stocker le JWT
export const TOKEN_KEY = 'iset_forum_jwt';

// Callback optionnel enregistré par AuthContext pour déconnecter l'utilisateur en cas de 401 sur route protégée
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur de requête : ajoute automatiquement le Bearer Token s'il existe dans SecureStore
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // En cas d'erreur de lecture SecureStore 
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponse : normalise les erreurs HTTP (401, 403, réseau) sans exposer de données sensibles
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!error.response) {
      const networkError = new Error(
        "Impossible de joindre le serveur. Vérifiez votre connexion Wi-Fi et l'adresse du backend."
      );
      networkError.isNetworkError = true;
      return Promise.reject(networkError);
    }

    const { status, data, config } = error.response;
    const isLoginRequest = config?.url?.includes('/api/auth/login');
    const serverMessage =
      typeof data?.detail === 'string' && data.detail.trim().length > 0
        ? data.detail.trim()
        : typeof data?.message === 'string' && data.message.trim().length > 0
          ? data.message.trim()
          : null;

    let message = 'Une erreur inattendue est survenue.';

    if (status === 401) {
      if (isLoginRequest) {
        message = 'Email ou mot de passe incorrect.';
      } else {
        message = 'Votre session a expiré. Veuillez vous reconnecter.';
        if (typeof unauthorizedHandler === 'function') {
          unauthorizedHandler();
        }
      }
    } else if (status === 403) {
      message =
        serverMessage ||
        'Accès refusé. Vérifiez que votre adresse email est confirmée ou vos permissions.';
    } else if (status === 409) {
      message = serverMessage || 'Un compte existe déjà avec cette adresse email.';
    } else if (status >= 500) {
      message = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
    } else if (serverMessage) {
      message = serverMessage;
    }

    const formattedError = new Error(message);
    formattedError.status = status;
    return Promise.reject(formattedError);
  }
);

export default api;
