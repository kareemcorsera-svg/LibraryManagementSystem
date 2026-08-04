/**
 * Notification Service — Stub for Expo Go compatibility
 * Actual in-app notifications handled by notificationStore + NotificationBanner
 * expo-notifications push features removed from Expo Go SDK 53+
 */

import { saveToHistory } from './notification-history.service';

export function setupNotificationListeners(
  _onReceived?: (notification: any) => void,
  _onResponse?: (response: any) => void,
): () => void {
  return () => {};
}

export async function requestNotificationPermissions(): Promise<boolean> {
  return false;
}

export async function scheduleNotification(
  title: string,
  body:  string,
): Promise<string | null> {
  // Save to in-app history
  await saveToHistory({
    type:  'other',
    title,
    body,
  }).catch(() => {});
  return null;
}

export async function cancelNotification(_id: string): Promise<void> {}
export async function cancelAllNotifications(): Promise<void> {}
export async function areNotificationsEnabled(): Promise<boolean> { return false; }
export async function getNotificationSettings(): Promise<any> {
  return { enabled: false, lowStockAlert: false, newSaleAlert: false, reminderAlert: false, systemAlert: false };
}
export async function saveNotificationSettings(_settings: any): Promise<void> {}
