/**
 * In-app notification store — works without expo-notifications
 */

import { create } from 'zustand';
import type { BannerNotification } from '@/components/ui/NotificationBanner';
import { saveToHistory, getUnreadCount } from '@/services/notification-history.service';

interface NotificationStore {
  current:     BannerNotification | null;
  queue:       BannerNotification[];
  unreadCount: number;
  show:        (n: Omit<BannerNotification, 'id'>) => void;
  dismiss:     () => void;
  refreshCount: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  current:     null,
  queue:       [],
  unreadCount: 0,

  show: (n) => {
    const notif: BannerNotification = { ...n, id: Date.now().toString() };

    // Save to history then update unread count
    saveToHistory({
      type:  'other',
      title: notif.title,
      body:  notif.message,
    }).then(() => {
      getUnreadCount().then((c) => set({ unreadCount: c }));
    }).catch(() => {});

    const { current } = get();
    if (!current) {
      set({ current: notif });
    } else {
      set((s) => ({ queue: [...s.queue, notif] }));
    }
  },

  dismiss: () => {
    const { queue } = get();
    if (queue.length > 0) {
      const [next, ...rest] = queue;
      set({ current: next, queue: rest });
    } else {
      set({ current: null });
    }
  },

  refreshCount: () => {
    getUnreadCount().then((c) => set({ unreadCount: c })).catch(() => {});
  },
}));

// Helper functions
export function notifyLowStock(productName: string, stock: number, minStock: number) {
  const store = useNotificationStore.getState();
  if (stock === 0) {
    store.show({ type: 'error', title: 'نفد المخزون', message: `نفد مخزون "${productName}" — يرجى إعادة التوريد` });
  } else {
    store.show({ type: 'warning', title: 'مخزون منخفض', message: `"${productName}" — الكمية ${stock} (الحد الأدنى ${minStock})` });
  }
}

export function notifySaleSuccess(invoiceNumber: string, total: number) {
  const store = useNotificationStore.getState();
  store.show({ type: 'success', title: 'تم البيع بنجاح', message: `فاتورة ${invoiceNumber}` });
}
