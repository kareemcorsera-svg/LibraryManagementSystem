/**
 * More Screen — Navigation to secondary pages
 */

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons }          from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar }            from '@/components/ui/Avatar';
import { Card }              from '@/components/ui/Card';
import { useAuthStore }      from '@/store/authStore';
import { textStyles }        from '@/theme/typography';
import { spacing }           from '@/theme/spacing';
import { componentRadius }   from '@/theme/radius';
import { shadows }           from '@/theme/shadows';
import { STORE_INFO }        from '@/constants';
import { useAppTheme }       from '@/theme/themeContext';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';

interface MenuItemProps {
  icon:     string;
  label:    string;
  subtitle?: string;
  onPress:  () => void;
  color?:   string;
  badge?:   string | number;
}

function MenuItem({ icon, label, subtitle, onPress, color, badge }: MenuItemProps) {
  const colors = useAppTheme();
  const itemColor = color ?? colors.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        flexDirection:  'row',
        alignItems:     'center',
        justifyContent: 'space-between',
        paddingVertical: spacing[3],
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
        <Ionicons name="chevron-back" size={16} color={colors.textTertiary} />
        {badge && (
          <View style={{
            backgroundColor: colors.errorLight,
            borderRadius:    99,
            paddingHorizontal: spacing[2],
            paddingVertical:  1,
            minWidth: 24,
            alignItems: 'center',
          }}>
            <Text style={[textStyles.labelSmall, { color: colors.error, fontWeight: '600' }]}>
              {badge}
            </Text>
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3], flex: 1, justifyContent: 'flex-end' }}>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>{label}</Text>
          {subtitle && <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{subtitle}</Text>}
        </View>
        <View style={{
          width:           40,
          height:          40,
          borderRadius:    componentRadius.md,
          backgroundColor: `${itemColor}18`,
          alignItems:      'center',
          justifyContent:  'center',
        }}>
          <Ionicons name={icon as any} size={20} color={itemColor} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function MenuSection({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useAppTheme();
  return (
    <View>
      <Text style={[textStyles.labelSmall, {
        color:          colors.textTertiary,
        textAlign:      'right',
        marginBottom:   spacing[1],
        paddingHorizontal: spacing[1],
      }]}>
        {title}
      </Text>
      <Card style={{ gap: 0, padding: spacing[3] }}>
        {children}
      </Card>
    </View>
  );
}

function Divider() {
  const colors = useAppTheme();
  return <View style={{ height: 1, backgroundColor: colors.borderLight, marginVertical: spacing[1] }} />;
}

export default function MoreScreen() {
  const colors = useAppTheme();
  const router   = useRouter();
  const insets   = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const { count: unreadCount, refresh: refreshUnread } = useUnreadNotifications();

  // Refresh unread count every time this tab is focused
  useFocusEffect(
    React.useCallback(() => {
      refreshUnread();
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{
        backgroundColor:  colors.surface,
        paddingTop:       insets.top + spacing[4],
        paddingHorizontal: spacing[4],
        paddingBottom:    spacing[4],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
      }}>
        <Text style={[textStyles.h3, { color: colors.textPrimary, textAlign: 'right' }]}>
          المزيد
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding:      spacing[4],
          gap:          spacing[4],
          paddingBottom: insets.bottom + spacing[6],
        }}
      >
        {/* Profile card */}
        <TouchableOpacity
          onPress={() => router.push('/profile')}
          activeOpacity={0.85}
          style={{
            flexDirection:   'row',
            alignItems:      'center',
            justifyContent:  'space-between',
            backgroundColor: colors.primary,
            borderRadius:    componentRadius.card,
            padding:         spacing[4],
            ...shadows.primary,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
            <Ionicons name="chevron-back" size={18} color="rgba(255,255,255,0.7)" />
            <Text style={[textStyles.labelSmall, { color: 'rgba(255,255,255,0.7)' }]}>
              عرض الملف الشخصي
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[textStyles.labelLarge, { color: colors.primaryContrast }]}>
                {user?.name}
              </Text>
              <Text style={[textStyles.caption, { color: 'rgba(255,255,255,0.7)' }]}>
                {user?.role === 'admin' ? 'مدير النظام' : user?.role === 'cashier' ? 'كاشير' : 'مسؤول المخزن'}
              </Text>
            </View>
            <Avatar name={user?.name ?? 'U'} size="lg" bgColor="rgba(255,255,255,0.25)" />
          </View>
        </TouchableOpacity>

        {/* Management */}
        <MenuSection title="الإدارة">
          <MenuItem icon="layers-outline"   label="المخزون"  subtitle="تتبع الكميات"       onPress={() => router.push('/inventory')}          color={colors.info} />
          <Divider />
          <MenuItem icon="business-outline" label="الموردون" subtitle="إدارة الموردين"      onPress={() => router.push('/suppliers' as any)}   color={colors.success} />
          <Divider />
          <MenuItem icon="receipt-outline"  label="الفواتير" subtitle="سجل العمليات"        onPress={() => router.push('/invoices' as any)}    color={colors.primary} />
          <Divider />
          <MenuItem icon="bar-chart-outline" label="التقارير" subtitle="إحصاءات وتحليلات"   onPress={() => router.push('/reports')}            color={colors.secondary} />
        </MenuSection>

        {/* System */}
        <MenuSection title="النظام">
          <MenuItem 
            icon="notifications-outline" 
            label="سجل الإشعارات" 
            onPress={() => router.push('/notifications-history' as any)} 
            color={colors.info}
            badge={unreadCount > 0 ? unreadCount : undefined}
          />
          <Divider />
          <MenuItem icon="shield-outline"       label="الأدوار والصلاحيات" onPress={() => router.push('/roles')}    color={colors.warning} />
          <Divider />
          <MenuItem icon="settings-outline"     label="الإعدادات"          onPress={() => router.push('/settings')} color={colors.textSecondary} />
        </MenuSection>

        {/* Store info */}
        <Card style={{ gap: spacing[3] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
              v1.0.0
            </Text>
            <Text style={[textStyles.labelLarge, { color: colors.textPrimary }]}>
              {STORE_INFO.nameAr}
            </Text>
          </View>
          <View style={{ gap: spacing[1.5] }}>
            {[
              { icon: 'location-outline',  text: STORE_INFO.address },
              { icon: 'call-outline',      text: STORE_INFO.phone },
              { icon: 'mail-outline',      text: STORE_INFO.email },
            ].map((row) => (
              <View key={row.icon} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing[2] }}>
                <Text style={[textStyles.caption, { color: colors.textSecondary }]}>{row.text}</Text>
                <Ionicons name={row.icon as any} size={14} color={colors.textTertiary} />
              </View>
            ))}
          </View>
        </Card>

        {/* Logout */}
        <TouchableOpacity
          onPress={() => { logout(); router.replace('/(auth)/login'); }}
          style={{
            flexDirection:  'row',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            spacing[2],
            backgroundColor: colors.errorLight,
            borderRadius:   componentRadius.button,
            paddingVertical: spacing[4],
          }}
        >
          <Text style={[textStyles.labelLarge, { color: colors.error }]}>تسجيل الخروج</Text>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
