import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, LoginCredentials, RegisterCredentials } from '../types'
import { authApi } from '../services/authApi'

interface AuthStore {
  user:            User | null
  token:           string | null
  isAuthenticated: boolean
  isLoading:       boolean
  error:           string | null
  login:           (credentials: LoginCredentials) => Promise<void>
  register:        (payload: RegisterCredentials) => Promise<void>
  logout:          () => void
  clearError:      () => void
}
const MOCK_USERS: Record<string, { user: User; password: string }> = {
  'admin': {
    password: 'Admin@123',
    user: { id: 'u1', name: 'ريما العلي', email: 'admin@reema-library.sy', role: 'admin', createdAt: '2018-01-01' },
  },
  'admin@rima.sy': {
    password: 'admin123',
    user: { id: 'u1', name: 'ريما العلي', email: 'admin@rima.sy', role: 'admin', createdAt: '2018-01-01' },
  },
  'cashier@rima.sy': {
    password: 'cashier123',
    user: { id: 'u2', name: 'أحمد محمود', email: 'cashier@rima.sy', role: 'cashier', createdAt: '2021-03-15' },
  },
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user:            null,
      token:           null,
      isAuthenticated: false,
      isLoading:       false,
      error:           null,

      // ── LOGIN ───────────────────────────────────────────────
      login: async (credentials) => {
        set({ isLoading: true, error: null })
        try {
          const { user, token } = await authApi.login(credentials)
          set({ user, token, isAuthenticated: true })
        } catch (apiErr: any) {
          // TypeError = network error (API not running)
          // Error with message = API responded with error (wrong password etc.)
          const isNetworkError = apiErr instanceof TypeError

          if (!isNetworkError) {
            // API is running but returned an error → show it
            const msg = apiErr.message ?? 'اسم المستخدم أو كلمة المرور غير صحيحة'
            set({ error: msg })
            throw new Error(msg)
          }

          // API is offline → use mock
          await new Promise((r) => setTimeout(r, 700))
          const mock = MOCK_USERS[credentials.username.toLowerCase()]
          if (mock && mock.password === credentials.password) {
            set({ user: mock.user, token: 'mock-token', isAuthenticated: true })
          } else {
            const msg = 'اسم المستخدم أو كلمة المرور غير صحيحة'
            set({ error: msg })
            throw new Error(msg)
          }
        } finally {
          set({ isLoading: false })
        }
      },

      // ── REGISTER ────────────────────────────────────────────
      register: async (payload) => {
        set({ isLoading: true, error: null })
        try {
          const { user, token } = await authApi.register(payload)
          set({ user, token, isAuthenticated: true })
        } catch (apiErr: any) {
          const isNetworkError =
            apiErr instanceof TypeError ||
            apiErr.name === 'TypeError' ||
            apiErr.message?.toLowerCase().includes('fetch') ||
            apiErr.message?.toLowerCase().includes('network') ||
            apiErr.message?.toLowerCase().includes('failed to fetch') ||
            apiErr.message?.toLowerCase().includes('load failed')

          // Offline → simulate success with demo user
          if (!isNetworkError) {
            set({ error: apiErr.message })
            throw apiErr
          }

          await new Promise((r) => setTimeout(r, 800))
          const demoUser: User = {
            id:        'demo-' + Date.now(),
            name:      payload.fullName,
            email:     payload.email,
            role:      'cashier',
            createdAt: new Date().toISOString(),
          }
          set({ user: demoUser, token: 'mock-token', isAuthenticated: true })
        } finally {
          set({ isLoading: false })
        }
      },

      // ── LOGOUT ──────────────────────────────────────────────
      logout: () => {
        authApi.logout()
        set({ user: null, token: null, isAuthenticated: false, error: null })
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'rima-auth' }
  )
)
