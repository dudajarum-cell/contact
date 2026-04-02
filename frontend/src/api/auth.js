import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

const getToken = () => localStorage.getItem('token');

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message;
    const errors = err.response?.data?.errors || [];
    return Promise.reject({ message, errors, status: err.response?.status });
  }
);

export const registerApi = (data) => api.post('/api/auth/register', data);
export const loginApi    = (data) => api.post('/api/auth/login', data);
export const googleLoginApi = (credential) => api.post('/api/auth/google', { credential });
export const getMeApi    = ()     => api.get('/api/auth/me');
