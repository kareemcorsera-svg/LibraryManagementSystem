/**
 * Generic data fetching hook with loading/error/refetch states
 * Falls back to mock data when API is unreachable
 */
import { useState, useEffect, useCallback } from 'react'

interface UseApiState<T> {
  data:     T | null
  loading:  boolean
  error:    string | null
  refetch:  () => void
}

export function useApi<T>(
  fetcher:   () => Promise<T>,
  fallback?: T,
  deps:      unknown[] = [],
): UseApiState<T> {
  const [data,    setData]    = useState<T | null>(fallback ?? null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      setData(result)
    } catch (err: any) {
      setError(err.message ?? 'حدث خطأ')
      if (fallback !== undefined) setData(fallback)
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => { fetch() }, [fetch])

  return { data, loading, error, refetch: fetch }
}
