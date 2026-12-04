import api from './api';

/**
 * Authentifie l'utilisateur auprès du backend Spring Boot.
 */
export const loginRequest = async (email, password) => {
  const response = await api.post('/api/auth/login', {
    email: email.trim(),
    password,
  });
  return response.data;
};

/**
 * Inscription d'un nouvel utilisateur (POST /api/auth/register).
 */
export const registerRequest = async ({ fullName, email, password }) => {
  const response = await api.post('/api/auth/register', {
    fullName: fullName.trim(),
    email: email.trim(),
    password,
  });
  return response.data;
};

/**
 * Vérification de l'adresse email (POST /api/auth/verify-email).
 */
export const verifyEmailRequest = async (token) => {
  const response = await api.post('/api/auth/verify-email', {
    token: token.trim(),
  });
  return response.data;
};

/**
 * Renvoi de l'email de vérification 
 */
export const resendVerificationRequest = async (email) => {
  const response = await api.post('/api/auth/resend-verification', {
    email: email.trim(),
  });
  return response.data;
};

 
export const logoutRequest = async (refreshToken) => {
  await api.post('/api/auth/logout', { refreshToken });
};

/**
 * Changement de mot de passe (PUT /api/users/me/password, protégé par Bearer Token).
 */
export const changePasswordRequest = async (currentPassword, newPassword) => {
  await api.put('/api/users/me/password', {
    currentPassword,
    newPassword,
  });
};
