/**
 * Notifications History Screen
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { formatDateTime } from '@/utils';
import { useAppTheme } from '@/theme/themeContext';
import {
  getHistory,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearHistory,
  type NotificationRecord,
} from '@/services/notification-history.service';

const NOTIFICATION_ICONS: Record<NotificationRecord['type'], string> = {
  low_stock: 'warning',
  new_sale: 'checkmark-circle',
  daily_sales: 'bar-chart',
  daily_reminder: 'time',
  low_stock_summary: 'alert-circle',
  other: 'notifications',
};

const NOTIFICATION_COLORS: Record<NotificationRecord['type'], string> = {
  low_stock: '#f59e0b',
  new_sale: '#10b981',
  daily_sales: '#3b82f6',
  daily_reminder: '#8b5cf6',
  low_stock_summary: '#ef4444',
  other: '#6b7280',
};

export default function NotificationsHistoryScreen() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const loadNotifications = async () => {
    try {
      const history = await getHistory();
      setNotifications(history);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
    loadNotifications();
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    loadNotifications();
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      'حذف الإشعار',
      'هل تريد حذف هذا الإشعار؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'حذف', 
          style: 'destructive',
          onPress: async () => {
            await deleteNotification(id);
            loadNotifications();
          }
        },
      ]
    );
  };

  const handleClearAll = async () => {
    Alert.alert(
      'مسح جميع الإشعارات',
      'هل تريد حذف جميع الإشعارات من السجل؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'مسح الكل', 
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            loadNotifications();
          }
        },
      ]
    );
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => !n.read);

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="سجل الإشعارات" showBack />
        <LoadingState message="جاري التحميل..." />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="سجل الإشعارات" showBack />

      {/* Filter & Actions */}
      <View style={{
        flexDirection: 'row',
        padding: spacing[4],
        gap: spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
        backgroundColor: colors.surface,
      }}>
        <View style={{ flexDirection: 'row', gap: spacing[2], flex: 1 }}>
          {[
            { id: 'all' as const, label: 'الكل', count: notifications.length },
            { id: 'unread' as const, label: 'غير مقروءة', count: unreadCount },
          ].map(tab => {
            const active = filter === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setFilter(tab.id)}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: spacing[1],
                  paddingVertical: spacing[2],
                  borderRadius: componentRadius.buttonSm,
                  backgroundColor: active ? colors.primaryLight : colors.surfaceMuted,
                }}
              >
                <Text style={[
                  textStyles.labelMedium,
                  { color: active ? colors.primary : colors.textSecondary }
                ]}>
                  {tab.label}
                </Text>
                {tab.count > 0 && (
                  <View style={{
                    minWidth: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: active ? colors.primary : colors.textTertiary,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 6,
                  }}>
                    <Text style={[
                      textStyles.labelSmall,
                      { color: colors.primaryContrast, fontSize: 11 }
                    ]}>
                      {tab.count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Actions Menu */}
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              'إجراءات',
              '',
              [
                { text: 'وضع علامة مقروء على الكل', onPress: handleMarkAllAsRead },
                { text: 'مسح جميع الإشعارات', onPress: handleClearAll, style: 'destructive' },
                { text: 'إلغاء', style: 'cancel' },
              ]
            );
          }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.surfaceMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="ellipsis-vertical" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: spacing[4],
          gap: spacing[3],
          paddingBottom: insets.bottom + spacing[6],
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {filteredNotifications.length === 0 ? (
          <EmptyState
            icon="notifications-outline"
            title={filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات'}
            subtitle={filter === 'unread' ? 'جميع الإشعارات مقروءة' : 'لم يتم استلام أي إشعارات بعد'}
          />
        ) : (
          filteredNotifications.map((notification) => {
            const icon = NOTIFICATION_ICONS[notification.type];
            const color = NOTIFICATION_COLORS[notification.type];
            
            return (
              <TouchableOpacity
                key={notification.id}
                onPress={() => handleMarkAsRead(notification.id)}
                onLongPress={() => handleDelete(notification.id)}
                activeOpacity={0.7}
                style={{
                  backgroundColor: notification.read ? colors.surface : colors.primaryLighter,
                  borderRadius: componentRadius.card,
                  padding: spacing[4],
                  gap: spacing[2],
                  borderRightWidth: 4,
                  borderRightColor: color,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3] }}>
                  <View style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: `${color}20`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Ionicons name={icon as any} size={20} color={color} />
                  </View>

                  <View style={{ flex: 1, gap: spacing[1] }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={[
                        textStyles.labelLarge,
                        { 
                          color: colors.textPrimary,
                          fontWeight: notification.read ? '400' : '600',
                        }
                      ]}>
                        {notification.title}
                      </Text>
                      {!notification.read && (
                        <View style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: colors.primary,
                        }} />
                      )}
                    </View>

                    <Text style={[
                      textStyles.bodySmall,
                      { color: colors.textSecondary }
                    ]}>
                      {notification.body}
                    </Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing[1] }}>
                      <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
                        {formatDateTime(notification.timestamp)}
                      </Text>
                      
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation();
                          handleDelete(notification.id);
                        }}
                        style={{
                          padding: spacing[1],
                        }}
                      >
                        <Ionicons name="trash-outline" size={16} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
