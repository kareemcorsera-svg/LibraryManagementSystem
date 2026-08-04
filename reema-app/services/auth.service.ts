/**
 * Auth Service — connects to ReemaLibrary.API
 * Endpoints match AuthController.cs exactly
 */

import api from './api';
import type { User, AuthTokens } from '@/types';

// ── Response types matching ApiResponse<T> from backend ───────
interface BackendResponse<T> {
  success: boolean;
  message: string;
  data:    T;
  errors:  string[];
}

interface AuthData {
  accessToken: string;
  expiresAt:   string;
  user: {
    userId:       number;
    fullName:     string;
    username:     string;
    email:        string;
    phoneNumber?: string;
    profileImage?:string;
    roleName:     string;
    roleId:       number;
  };
}

export interface LoginResponse {
  user:   User;
  tokens: AuthTokens;
}

export interface RegisterPayload {
  fullName:     string;
  username:     string;
  email:        string;
  phoneNumber?: string;
  password:     string;
  roleId?:      number;
}

// ── Map backend user → app User type ─────────────────────────
function mapUser(raw: AuthData['user']): User {
  const roleMap: Record<number, 'admin' | 'cashier' | 'manager'> = {
    1: 'admin',
    2: 'admin',   // Manager maps to admin in frontend
    3: 'cashier',
    4: 'cashier', // Inventory Manager maps to cashier
  };
  return {
    id:        raw.userId.toString(),
    name:      raw.fullName,
    email:     raw.email,
    phone:     raw.phoneNumber,
    role:      roleMap[raw.roleId] ?? 'cashier',
    isActive:  true,
    createdAt: new Date().toISOString(),
  };
}

// ── Auth service ──────────────────────────────────────────────
export const authService = {

  // POST /api/auth/login
  login: async (credentials: { email: string; password: string }): Promise<LoginResponse> => {
    const { data } = await api.post<BackendResponse<AuthData>>(
      '/auth/login',
      { usernameOrEmail: credentials.email, password: credentials.password },
      { withCredentials: true } // send/receive HttpOnly cookie
    );

    if (!data.success) throw new Error(data.message);

    return {
      user:   mapUser(data.data.user),
      tokens: {
        accessToken:  data.data.accessToken,
        refreshToken: '', // stored in HttpOnly cookie — not in JS
      },
    };
  },

  // POST /api/auth/register
  register: async (payload: RegisterPayload): Promise<LoginResponse> => {
    const { data } = await api.post<BackendResponse<AuthData>>(
      '/auth/register',
      { ...payload, roleId: payload.roleId ?? 3 },
      { withCredentials: true }
    );

    if (!data.success) throw new Error(data.message);

    return {
      user:   mapUser(data.data.user),
      tokens: {
        accessToken:  data.data.accessToken,
        refreshToken: '',
      },
    };
  },

  // POST /api/auth/logout
  logout: async (): Promise<void> => {
    await api.post('/auth/logout', {}, { withCredentials: true }).catch(() => {});
  },

  // POST /api/auth/refresh
  refreshToken: async (): Promise<AuthTokens> => {
    const { data } = await api.post<BackendResponse<AuthData>>(
      '/auth/refresh',
      {},
      { withCredentials: true }
    );
    if (!data.success) throw new Error(data.message);
    return {
      accessToken:  data.data.accessToken,
      refreshToken: '',
    };
  },

  // GET /api/auth/me
  getProfile: async (): Promise<User> => {
    const { data } = await api.get<BackendResponse<AuthData['user']>>('/auth/me');
    if (!data.success) throw new Error(data.message);
    return mapUser(data.data);
  },

  // POST /api/auth/change-password
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    const { data } = await api.post<BackendResponse<null>>(
      '/auth/change-password',
      { currentPassword, newPassword }
    );
    if (!data.success) throw new Error(data.message);
  },
};
