import { useState, useEffect } from 'react'

interface ExchangeRateState {
  rate: number | null
  loading: boolean
  error: boolean
  lastUpdated: string | null
}

const CACHE_KEY = 'rima_usd_syp_rate'
const CACHE_DURATION = 30 * 60 * 1000 // 30 دقيقة

interface CachedRate {
  rate: number
  timestamp: number
  lastUpdated: string
}

export function useExchangeRate() {
  const [state, setState] = useState<ExchangeRateState>({
    rate: null,
    loading: true,
    error: false,
    lastUpdated: null,
  })

  useEffect(() => {
    // تحقق من الكاش أولاً
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try {
        const parsed: CachedRate = JSON.parse(cached)
        const age = Date.now() - parsed.timestamp
        if (age < CACHE_DURATION) {
          setState({ rate: parsed.rate, loading: false, error: false, lastUpdated: parsed.lastUpdated })
          return
        }
      } catch {
        // كاش تالف — نتجاهله
      }
    }

    fetchRate()
  }, [])

  async function fetchRate() {
    setState((s) => ({ ...s, loading: true, error: false }))
    try {
      const res = await fetch(
        'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json'
      )
      if (!res.ok) throw new Error('فشل الاتصال')
      const data = await res.json()
      const rate: number = data?.usd?.syp

      if (!rate) throw new Error('SYP غير متوفر')

      const now = new Date()
      const lastUpdated = now.toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })

      // احفظ في الكاش
      const cached: CachedRate = { rate, timestamp: Date.now(), lastUpdated }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cached))

      setState({ rate, loading: false, error: false, lastUpdated })
    } catch {
      // جرب mirror ثاني
      try {
        const res2 = await fetch(
          'https://latest.currency-api.pages.dev/v1/currencies/usd.json'
        )
        const data2 = await res2.json()
        const rate: number = data2?.usd?.syp
        if (!rate) throw new Error()

        const lastUpdated = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })
        const cached: CachedRate = { rate, timestamp: Date.now(), lastUpdated }
        localStorage.setItem(CACHE_KEY, JSON.stringify(cached))

        setState({ rate, loading: false, error: false, lastUpdated })
      } catch {
        setState((s) => ({ ...s, loading: false, error: true }))
      }
    }
  }

  return { ...state, refresh: fetchRate }
}
