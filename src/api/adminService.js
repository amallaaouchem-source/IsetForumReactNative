import api from './api';

/**
 * Liste tous les comptes utilisateurs inscrits (GET /api/users, réservé ADMIN).
 */
export const getUsers = async () => {
  const response = await api.get('/api/users');
  return response.data;
};

/**
 * Liste les adresses email autorisées à s'inscrire (GET /api/admin/allowed, réservé ADMIN).
 */
export const getAllowedMembers = async () => {
  const response = await api.get('/api/admin/allowed');
  return response.data;
};

/**
 * Autorise une adresse email avec un rôle donné (POST /api/admin/allowed).
 */
export const addAllowedMember = async (email, role) => {
  const params = new URLSearchParams({
    email: email.trim(),
    role,
  });
  const response = await api.post(`/api/admin/allowed?${params.toString()}`);
  return response.data;
};

/**
 * Retire une autorisation d'inscription (DELETE /api/admin/allowed).
 */
export const removeAllowedMember = async (email) => {
  const params = new URLSearchParams({ email });
  await api.delete(`/api/admin/allowed?${params.toString()}`);
};
