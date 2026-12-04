import api, { API_URL } from './api';


const utf8ToBase64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : 0;

    result += chars[b1 >> 2];
    result += chars[((b1 & 3) << 4) | (b2 >> 4)];
    result += i + 1 < bytes.length ? chars[((b2 & 15) << 2) | (b3 >> 6)] : '=';
    result += i + 2 < bytes.length ? chars[b3 & 63] : '=';
  }
  return result;
};

const buildResourceFormData = (title, description) => {
  const formData = new FormData();
  const jsonPayload = JSON.stringify({
    title: title.trim(),
    description: description.trim(),
  });

  formData.append('input', {
    uri: `data:application/json;base64,${utf8ToBase64(jsonPayload)}`,
    name: 'input.json',
    type: 'application/json',
  });

  return formData;
};

export const getResources = async () => {
  const response = await api.get('/api/resources');
  return response.data;
};

export const getResourceById = async (id) => {
  const response = await api.get(`/api/resources/${id}`);
  return response.data;
};

export const createResource = async ({ title, description }) => {
  const formData = buildResourceFormData(title, description);
  const response = await api.post('/api/resources', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const updateResource = async (
  id,
  { title, description, removeMedia = false, removeAttachment = false }
) => {
  const formData = buildResourceFormData(title, description);
  const response = await api.put(
    `/api/resources/${id}?removeMedia=${Boolean(removeMedia)}&removeAttachment=${Boolean(removeAttachment)}`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return response.data;
};

export const deleteResource = async (id) => {
  await api.delete(`/api/resources/${id}`);
};

export const getResourceFileUrl = (id, kind) => {
  return `${API_URL}/api/resources/${id}/files/${kind}`;
};
