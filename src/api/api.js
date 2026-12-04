import { create } from 'axios';
import * as SecureStore from 'expo-secure-store';

export const API_URL = 'http://192.168.100.6:8081';
const TOKEN_KEY = 'iset_forum_jwt';
const REFRESH_KEY = 'iset_forum_refresh';
const USER_KEY = 'iset_forum_user';

const publicAuthPaths = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/verify-email',
  '/api/auth/resend-verification',
  '/api/auth/refresh',
  '/api/auth/logout',
]);

const api = create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

let session = null;
let nextSessionId = 0;
let unauthorizedHandler = null;
let storageTask = Promise.resolve();

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

// Termine chaque écriture avant de nettoyer ou de remplacer la session.
const updateStorage = (operation) => {
  const task = storageTask.then(operation);
  storageTask = task.catch(() => {});
  return task;
};

const sessionExpired = () =>
  Object.assign(new Error('Votre session a expiré. Veuillez vous reconnecter.'), { status: 401 });

export const clearSession = () => {
  session = null;
  const cleanup = updateStorage(async () => {
    await Promise.allSettled(
      [TOKEN_KEY, REFRESH_KEY, USER_KEY].map((key) => SecureStore.deleteItemAsync(key))
    );
  });
  unauthorizedHandler?.();
  return cleanup;
};

const readTokens = (data) => {
  const { token, refreshToken } = data ?? {};
  if (typeof token !== 'string' || !token.trim() ||
      typeof refreshToken !== 'string' || !refreshToken.trim()) {
    throw new Error('Réponse invalide du serveur.');
  }
  return { token, refreshToken };
};

const saveTokens = async ({ token, refreshToken }) => {
  await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const saveSession = async (data, user) => {
  const tokens = readTokens(data);
  try {
    await updateStorage(async () => {
      await saveTokens(tokens);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
      session = { ...tokens, id: ++nextSessionId };
    });
  } catch {
    await clearSession();
    throw new Error("Impossible d’enregistrer la session sur cet appareil.");
  }
};

export const loadSession = async () => {
  const [token, refreshToken, storedUser] = await Promise.all(
    [TOKEN_KEY, REFRESH_KEY, USER_KEY].map((key) => SecureStore.getItemAsync(key))
  );
  const user = JSON.parse(storedUser);
  if (!refreshToken?.trim() || !user?.id || !user?.email) {
    throw sessionExpired();
  }
  session = { token, refreshToken, id: ++nextSessionId };
  return { token, user };
};

export const refreshSession = () => {
  const current = session;
  if (!current) return Promise.reject(sessionExpired());

  if (!current.refreshTask) {
    current.refreshRequest = api.post('/api/auth/refresh', { refreshToken: current.refreshToken })
      .then(({ data }) => readTokens(data));

    current.refreshTask = current.refreshRequest
      .then((tokens) => updateStorage(async () => {
        if (session !== current) throw sessionExpired();
        await saveTokens(tokens);
        Object.assign(current, tokens);
      }))
      .catch(async (error) => {
        if (session === current && !error.isNetworkError && !(error.status >= 500)) {
          await clearSession();
        }
        throw error;
      })
      .finally(() => {
        current.refreshRequest = null;
        current.refreshTask = null;
      });
  }
  return current.refreshTask;
};

export const endSession = async () => {
  const current = session;
  const pendingRefresh = current?.refreshRequest;
  await clearSession();
  // Si le serveur a déjà renouvelé le jeton, révoquer le nouveau jeton.
  const rotated = await pendingRefresh?.catch(() => null);
  return rotated?.refreshToken ?? current?.refreshToken;
};

const requestPath = (config) => (config?.url ?? '').split(/[?#]/)[0].replace(/\/+$/, '');

api.interceptors.request.use((config) => {
  if (!publicAuthPaths.has(requestPath(config))) {
    if (config.authRetried && config.sessionId !== session?.id) {
      throw sessionExpired();
    }
    config.sessionId = session?.id;
    if (session?.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!error.response) {
      if (error.status === 401) throw error;
      throw Object.assign(new Error(
        "Impossible de joindre le serveur. Vérifiez votre connexion Wi-Fi et l'adresse du backend."
      ), { isNetworkError: true });
    }

    const { status, data, config } = error.response;
    const path = requestPath(config);
    const isPublicAuth = publicAuthPaths.has(path);
    if (status === 401 && !isPublicAuth) {
      if (!config.authRetried && session && config.sessionId === session.id) {
        config.authRetried = true;
        // Une autre requête a peut-être déjà renouvelé ce jeton.
        if (config.headers.Authorization === `Bearer ${session.token}`) {
          await refreshSession();
        }
        if (config.sessionId === session?.id) return api(config);
      }
      throw sessionExpired();
    }

    const isTokenEndpoint = path === '/api/auth/refresh' || path === '/api/auth/logout';
    const serverMessage = isTokenEndpoint ? null : [data?.detail, data?.message]
      .find((value) => typeof value === 'string' && value.trim())?.trim();

    let message = serverMessage || 'Une erreur inattendue est survenue.';
    if (status === 401 && path === '/api/auth/login') {
      message = 'Email ou mot de passe incorrect.';
    } else if (isTokenEndpoint && (status === 400 || status === 401 || status === 403)) {
      throw sessionExpired();
    } else if (status === 403) {
      message = serverMessage ||
        'Accès refusé. Vérifiez que votre adresse email est confirmée ou vos permissions.';
    } else if (status === 409) {
      message = serverMessage || 'Un compte existe déjà avec cette adresse email.';
    } else if (status >= 500) {
      message = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
    }

    throw Object.assign(new Error(message), { status });
  }
);

export default api;
