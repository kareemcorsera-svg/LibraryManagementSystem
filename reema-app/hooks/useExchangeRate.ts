/**
 * useExchangeRate — USD to SYP exchange rate hook
 * Supports both manual user-entered rate and auto-fetch from API.
 * Manual rate always takes priority over fetched rate.
 */

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ExchangeRateState {
  rate:        number | null;
  loading:     boolean;
  error:       boolean;
  lastUpdated: string | null;
  isManual:    boolean;  // true = user entered manually
}

interface CachedRate {
  rate:        number;
  timestamp:   number;
  lastUpdated: string;
  isManual?:   boolean;
}

const CACHE_KEY      = 'rima_usd_syp_rate';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

const ENDPOINTS = [
  'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
  'https://latest.currency-api.pages.dev/v1/currencies/usd.json',
];

export function useExchangeRate() {
  const [state, setState] = useState<ExchangeRateState>({
    rate:        null,
    loading:     true,
    error:       false,
    lastUpdated: null,
    isManual:    false,
  });

  const fetchRate = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: false }));

    for (const url of ENDPOINTS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) continue;

        const data = await res.json();
        const rate: number = data?.usd?.syp;
        if (!rate || typeof rate !== 'number') continue;

        const lastUpdated = new Date().toLocaleTimeString('ar-SY', {
          hour: '2-digit', minute: '2-digit',
        });

        const cached: CachedRate = { rate, timestamp: Date.now(), lastUpdated, isManual: false };
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cached));

        setState({ rate, loading: false, error: false, lastUpdated, isManual: false });
        return;
      } catch {
        clearTimeout(timer);
      }
    }

    setState((s) => ({ ...s, loading: false, error: true }));
  }, []);

  // Save a manually entered rate — persists forever until changed
  const setManualRate = useCallback(async (manualRate: number) => {
    const lastUpdated = new Date().toLocaleTimeString('ar-SY', {
      hour: '2-digit', minute: '2-digit',
    });
    const cached: CachedRate = {
      rate:        manualRate,
      timestamp:   Date.now() + CACHE_DURATION * 999, // effectively never expires
      lastUpdated: `يدوي — ${lastUpdated}`,
      isManual:    true,
    };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cached));
    setState({ rate: manualRate, loading: false, error: false, lastUpdated: cached.lastUpdated, isManual: true });
  }, []);

  // Clear manual rate and fetch from API
  const clearManualRate = useCallback(async () => {
    await AsyncStorage.removeItem(CACHE_KEY);
    fetchRate();
  }, [fetchRate]);

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY).then((raw) => {
      if (raw) {
        try {
          const parsed: CachedRate = JSON.parse(raw);
          // Manual rates never expire — always use them
          if (parsed.isManual) {
            setState({
              rate:        parsed.rate,
              loading:     false,
              error:       false,
              lastUpdated: parsed.lastUpdated,
              isManual:    true,
            });
            return;
          }
          // Auto-fetched rate: check expiry
          const age = Date.now() - parsed.timestamp;
          if (age < CACHE_DURATION) {
            setState({
              rate:        parsed.rate,
              loading:     false,
              error:       false,
              lastUpdated: parsed.lastUpdated,
              isManual:    false,
            });
            return;
          }
        } catch {
          // corrupt cache — fall through
        }
      }
      fetchRate();
    });
  }, [fetchRate]);

  return { ...state, refresh: fetchRate, setManualRate, clearManualRate };
}
