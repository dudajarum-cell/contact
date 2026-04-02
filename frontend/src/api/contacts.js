import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ||
      (err.message === 'Network Error' ? 'Server bilan aloqa yo\'q' : err.message);
    const errors = err.response?.data?.errors || [];
    return Promise.reject({ message, errors, status: err.response?.status });
  }
);

export const fetchContacts   = ({ search = '', page = 1, limit = 20 } = {}) =>
  api.get('/api/contacts', { params: { search, page, limit } });

export const createContact   = (data) => api.post('/api/contacts', data);
export const importContacts  = (contacts) => api.post('/api/contacts/import', { contacts });
export const updateContact   = (id, data) => api.put(`/api/contacts/${id}`, data);
export const deleteContact   = (id) => api.delete(`/api/contacts/${id}`);
export const triggerBackup   = () => api.post('/api/backup/now');
