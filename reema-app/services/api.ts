/**
 * مكتبة ريما — Axios API Client
 * Centralized HTTP client with interceptors
 */

import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/authStore';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// ── Create instance ────────────────────────────────────────────
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept:         'application/json',
  },
});

// ── Request interceptor — attach token ────────────────────────
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { tokens } = useAuthStore.getState();
    if (tokens?.accessToken) {
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor — handle 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const isLogoutRequest = error.config?.url?.includes('/auth/logout');
    
    // Don't logout if this is already a logout request (prevents loop)
    if (error.response?.status === 401 && !isLogoutRequest) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);

export default api;
export { api as apiClient };
