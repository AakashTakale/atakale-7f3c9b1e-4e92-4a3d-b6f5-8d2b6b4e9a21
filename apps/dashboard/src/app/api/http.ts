import axios from 'axios';

export const http = axios.create({
  baseURL: 'http://localhost:3000/api',
});

http.interceptors.request.use((config) => {
  // Don't attach auth header to login
  if (config.url?.includes('/auth/login')) return config;

  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
