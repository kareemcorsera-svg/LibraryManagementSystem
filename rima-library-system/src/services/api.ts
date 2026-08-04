/**
 * Central API client for rima-library-system
 * Connects to ReemaLibrary.API at http://localhost:5000
 */

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

// ── Get JWT from zustand store without importing it (avoids circular deps)
function getToken(): string | null {
  try {
    const raw = localStorage.getItem('rima-auth')
    if (!raw) return null
    return JSON.parse(raw)?.state?.token ?? null
  } catch { return null }
}

interface ApiOpts extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>
}

async function request<T>(path: string, opts: ApiOpts = {}): Promise<T> {
  const token = getToken()
  const { params, ...rest } = opts

  // Build query string
  let url = `${BASE}${path}`
  if (params) {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&')
    if (qs) url += `?${qs}`
  }

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...rest.headers,
    },
    credentials: 'include',
    ...rest,
  })

  const json = await res.json()
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`)
  return json.data as T
}

// ── Typed helpers ─────────────────────────────────────────────
export const api = {
  get:    <T>(path: string, params?: ApiOpts['params']) =>
            request<T>(path, { method: 'GET', params }),
  post:   <T>(path: string, body?: unknown) =>
            request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put:    <T>(path: string, body?: unknown) =>
            request<T>(path, { method: 'PUT',  body: JSON.stringify(body) }),
  patch:  <T>(path: string, body?: unknown) =>
            request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) =>
            request<T>(path, { method: 'DELETE' }),
}

export default api
