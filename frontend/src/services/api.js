import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('mb_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      // Token expired/invalid — soft logout
      localStorage.removeItem('mb_token');
      localStorage.removeItem('mb_user');
    }
    return Promise.reject(err);
  }
);



export default api;
