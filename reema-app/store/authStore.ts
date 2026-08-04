/**
 * مكتبة ريما — Auth Store
 * Connects to ReemaLibrary.API backend
 * Falls back to mock data when API is unreachable
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, AuthTokens } from '@/types';
import { authService, type RegisterPayload } from '@/services/auth.service';

// ── Mock users — fallback when API is offline ─────────────────
const MOCK_USERS: Record<string, { user: User; password: string }> = {
  'admin@reema-library.sy': {
    password: 'Admin@123',
    user: { id: 'u1', name: 'مدير النظام', email: 'admin@reema-library.sy', phone: '+963 15 123 456', role: 'admin', isActive: true, createdAt: '2018-01-01' },
  },
  'admin': {
    password: 'Admin@123',
    user: { id: 'u1', name: 'مدير النظام', email: 'admin@reema-library.sy', phone: '+963 15 123 456', role: 'admin', isActive: true, createdAt: '2018-01-01' },
  },
  'karimtest': {
    password: 'Test@123',
    user: { id: 'u3', name: 'كريم الاختبار', email: 'karim@test.sy', phone: '+963 93 123 4567', role: 'cashier', isActive: true, createdAt: '2026-07-25' },
  },
};

interface AuthStore {
  user:            User | null;
  tokens:          AuthTokens | null;
  isAuthenticated: boolean;
  isLoading:       boolean;
  error:           string | null;

  login:         (emailOrUsername: string, password: string) => Promise<void>;
  register:      (payload: RegisterPayload) => Promise<void>;
  logout:        () => void;
  updateProfile: (data: Partial<User>) => void;
  clearError:    () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user:            null,
      tokens:          null,
      isAuthenticated: false,
      isLoading:       false,
      error:           null,

      // ── LOGIN ─────────────────────────────────────────────
      login: async (emailOrUsername, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authService.login({ email: emailOrUsername, password });
          set({ user: res.user, tokens: res.tokens, isAuthenticated: true });
        } catch (apiErr: any) {
          // TypeError = network error (API not running) → use mock
          const isNetworkError = apiErr instanceof TypeError;

          if (!isNetworkError) {
            // API responded with error → show it directly
            const msg = apiErr.response?.data?.message ?? apiErr.message ?? 'حدث خطأ، حاول مجدداً';
            set({ error: msg });
            throw new Error(msg);
          }

          // API offline → fall back to mock
          await new Promise((r) => setTimeout(r, 600));
          const key  = emailOrUsername.toLowerCase();
          const mock = MOCK_USERS[key];
          if (mock && mock.password === password) {
            set({
              user:   mock.user,
              tokens: { accessToken: 'mock-access-token', refreshToken: 'mock-refresh' },
              isAuthenticated: true,
            });
          } else {
            const err = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
            set({ error: err });
            throw new Error(err);
          }
        } finally {
          set({ isLoading: false });
        }
      },

      // ── REGISTER ──────────────────────────────────────────
      register: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authService.register(payload);
          // Auto-login after successful registration
          set({ user: res.user, tokens: res.tokens, isAuthenticated: true });
        } catch (apiErr: any) {
          const isNetworkError = !apiErr.response;
          if (isNetworkError) {
            // Demo mode: simulate success
            await new Promise((r) => setTimeout(r, 800));
            const demoUser: User = {
              id:        'demo-' + Date.now(),
              name:      payload.fullName,
              email:     payload.email,
              phone:     payload.phoneNumber,
              role:      'cashier',
              isActive:  true,
              createdAt: new Date().toISOString(),
            };
            set({
              user:   demoUser,
              tokens: { accessToken: 'mock-access-token', refreshToken: 'mock-refresh' },
              isAuthenticated: true,
            });
          } else {
            const msg = apiErr.response?.data?.message ?? apiErr.message ?? 'حدث خطأ في التسجيل';
            set({ error: msg });
            throw new Error(msg);
          }
        } finally {
          set({ isLoading: false });
        }
      },

      // ── LOGOUT ────────────────────────────────────────────
      logout: () => {
        authService.logout().catch(() => {});
        set({ user: null, tokens: null, isAuthenticated: false, error: null });
      },

      updateProfile: (data) => {
        const current = get().user;
        if (current) set({ user: { ...current, ...data } });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name:    'reema-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user:            state.user,
        tokens:          state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
