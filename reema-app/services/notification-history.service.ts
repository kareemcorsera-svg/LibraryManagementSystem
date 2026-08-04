/**
 * Notification History Service — Store and manage notification history
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'notification_history';
const MAX_HISTORY_SIZE = 100; // Keep last 100 notifications

export interface NotificationRecord {
  id: string;
  type: 'low_stock' | 'new_sale' | 'daily_sales' | 'daily_reminder' | 'low_stock_summary' | 'other';
  title: string;
  body: string;
  data?: any;
  timestamp: string;
  read: boolean;
}

/**
 * Save notification to history
 */
export async function saveToHistory(notification: Omit<NotificationRecord, 'id' | 'timestamp' | 'read'>): Promise<void> {
  try {
    const history = await getHistory();
    
    const newRecord: NotificationRecord = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...notification,
      timestamp: new Date().toISOString(),
      read: false,
    };

    // Add to beginning of array
    history.unshift(newRecord);

    // Keep only last MAX_HISTORY_SIZE items
    const trimmedHistory = history.slice(0, MAX_HISTORY_SIZE);

    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  } catch (error) {
    console.error('Error saving notification to history:', error);
  }
}

/**
 * Get all notification history
 */
export async function getHistory(): Promise<NotificationRecord[]> {
  try {
    const stored = await AsyncStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting notification history:', error);
    return [];
  }
}

/**
 * Get unread notifications count
 */
export async function getUnreadCount(): Promise<number> {
  try {
    const history = await getHistory();
    return history.filter(n => !n.read).length;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
}

/**
 * Mark notification as read
 */
export async function markAsRead(notificationId: string): Promise<void> {
  try {
    const history = await getHistory();
    const updated = history.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
}

/**
 * Mark all notifications as read
 */
export async function markAllAsRead(): Promise<void> {
  try {
    const history = await getHistory();
    const updated = history.map(n => ({ ...n, read: true }));
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error marking all as read:', error);
  }
}

/**
 * Delete a notification from history
 */
export async function deleteNotification(notificationId: string): Promise<void> {
  try {
    const history = await getHistory();
    const filtered = history.filter(n => n.id !== notificationId);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting notification:', error);
  }
}

/**
 * Clear all notification history
 */
export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}

/**
 * Get notifications by type
 */
export async function getByType(type: NotificationRecord['type']): Promise<NotificationRecord[]> {
  try {
    const history = await getHistory();
    return history.filter(n => n.type === type);
  } catch (error) {
    console.error('Error getting notifications by type:', error);
    return [];
  }
}

/**
 * Get notifications from specific date range
 */
export async function getByDateRange(from: Date, to: Date): Promise<NotificationRecord[]> {
  try {
    const history = await getHistory();
    return history.filter(n => {
      const date = new Date(n.timestamp);
      return date >= from && date <= to;
    });
  } catch (error) {
    console.error('Error getting notifications by date range:', error);
    return [];
  }
}

/**
 * Get today's notifications
 */
export async function getTodayNotifications(): Promise<NotificationRecord[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return getByDateRange(today, tomorrow);
}
