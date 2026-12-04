import api from './api';

export const getPublications = async (communityId = null) => {
  const url = communityId
    ? `/api/publications?communityId=${communityId}`
    : '/api/publications';
  const response = await api.get(url);
  return response.data;
};

export const getPublicationById = async (id) => {
  const response = await api.get(`/api/publications/${id}`);
  return response.data;
};

export const createPublication = async ({ title, content, communityId = null }) => {
  const response = await api.post('/api/publications', {
    title: title.trim(),
    content: content.trim(),
    communityId,
  });
  return response.data;
};

export const updatePublication = async (id, { title, content, communityId = null }) => {
  const response = await api.put(`/api/publications/${id}`, {
    title: title.trim(),
    content: content.trim(),
    communityId,
  });
  return response.data;
};

export const deletePublication = async (id) => {
  await api.delete(`/api/publications/${id}`);
};

export const sharePublication = async (id) => {
  const response = await api.post(`/api/publications/${id}/share`);
  return response.data;
};

export const getComments = async (publicationId) => {
  const response = await api.get(`/api/publications/${publicationId}/comments`);
  return response.data;
};

export const addComment = async (publicationId, content) => {
  const response = await api.post(`/api/publications/${publicationId}/comments`, {
    content: content.trim(),
  });
  return response.data;
};

export const updateComment = async (commentId, content) => {
  const response = await api.put(`/api/comments/${commentId}`, {
    content: content.trim(),
  });
  return response.data;
};

export const deleteComment = async (commentId) => {
  await api.delete(`/api/comments/${commentId}`);
};
