/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';

const API_URL ='http://117.232.64.75/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth token if needed
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const staffService = {
  getAll: () => axiosInstance.get('/staff/'),
  getById: (id: string) => axiosInstance.get(`/staff/${id}`),
  create: (data: any) => axiosInstance.post('/staff', data),
  update: (id: string, data: any) => axiosInstance.put(`/staff/${id}`, data),
  delete: (id: string) => axiosInstance.delete(`/staff/${id}`),
};