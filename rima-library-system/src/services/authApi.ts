/**
 * Auth API client — connects to ReemaLibrary.API (http://localhost:5000)
 * Used by the web project (rima-library-system)
 */

import type { User, LoginCredentials, RegisterCredentials } from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

interface BackendResponse<T> {
  success: boolean
  message: string
  data:    T
  errors:  string[]
}

interface AuthData {
  accessToken: string
  expiresAt:   string
  user: {
    userId:        number
    fullName:      string
    username:      string
    email:         string
    phoneNumber?:  string
    profileImage?: string
    roleName:      string
    roleId:        number
  }
}

function mapUser(raw: AuthData['user']): User {
  const roleMap: Record<number, User['role']> = {
    1: 'admin',
    2: 'admin',
    3: 'cashier',
    4: 'inventory_manager',
  }
  return {
    id:        raw.userId.toString(),
    name:      raw.fullName,
    email:     raw.email,
    role:      roleMap[raw.roleId] ?? 'cashier',
    createdAt: new Date().toISOString(),
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<BackendResponse<T>> {
  const url = `${BASE_URL}${path}`
  console.log(`[AuthAPI] ${options?.method ?? 'GET'} ${url}`)
  try {
    const res = await fetch(url, {
      headers:     { 'Content-Type': 'application/json', ...options?.headers },
      credentials: 'include',   // send/receive HttpOnly cookie for refresh token
      ...options,
    })
    console.log(`[AuthAPI] Response status: ${res.status}`)
    const json: BackendResponse<T> = await res.json()
    console.log('[AuthAPI] Response body:', json)
    if (!res.ok && !json.success) throw new Error(json.message ?? 'حدث خطأ')
    return json
  } catch (err) {
    console.error('[AuthAPI] Error:', err)
    throw err
  }
}

export const authApi = {
  login: async (creds: LoginCredentials): Promise<{ user: User; token: string }> => {
    console.log('[AuthAPI] Login payload:', { usernameOrEmail: creds.username, password: creds.password })
    const res = await request<AuthData>('/auth/login', {
      method: 'POST',
      body:   JSON.stringify({ usernameOrEmail: creds.username, password: creds.password }),
    })
    return { user: mapUser(res.data.user), token: res.data.accessToken }
  },

  register: async (payload: RegisterCredentials): Promise<{ user: User; token: string }> => {
    const res = await request<AuthData>('/auth/register', {
      method: 'POST',
      body:   JSON.stringify({ ...payload, roleId: payload.roleId ?? 3 }),
    })
    return { user: mapUser(res.data.user), token: res.data.accessToken }
  },

  logout: async (): Promise<void> => {
    await request('/auth/logout', { method: 'POST' }).catch(() => {})
  },

  me: async (token: string): Promise<User> => {
    const res = await request<AuthData['user']>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    return mapUser(res.data)
  },
}
