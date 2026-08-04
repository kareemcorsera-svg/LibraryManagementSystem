/**
 * Hook to get unread notifications count
 */

import { useState, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { getUnreadCount } from '@/services/notification-history.service';

export function useUnreadNotifications() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadCount = async () => {
    try {
      const unreadCount = await getUnreadCount();
      setCount(unreadCount);
    } catch (error) {
      console.error('Error loading unread count:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCount();

    // Refresh count when app comes to foreground
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        loadCount();
      }
    });

    // Refresh every minute while app is active
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') {
        loadCount();
      }
    }, 60000); // 1 minute

    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, []);

  return { count, loading, refresh: loadCount };
}
