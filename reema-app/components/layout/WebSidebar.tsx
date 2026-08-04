/**
 * WebSidebar — Desktop sidebar identical to rima-library-system live site
 * Only renders on web platform with width >= 768px
 */

import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Platform,
} from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons }               from '@expo/vector-icons';
import { useAuthStore }           from '@/store/authStore';
import { textStyles }             from '@/theme/typography';
import { spacing }                from '@/theme/spacing';
import { useAppTheme }            from '@/theme/themeContext';
import { useSettingsStore }        from '@/store/settingsStore';

const NAV_ITEMS = [
  { label: 'لوحة القيادة', icon: 'grid',         route: '/'          },
  { label: 'المنتجات',    icon: 'cube',           route: '/products'  },
  { label: 'المخزون',     icon: 'layers',         route: '/inventory' },
  { label: 'نقطة البيع',  icon: 'cart',           route: '/sales'     },
  { label: 'العملاء',     icon: 'people',         route: '/customers' },
  { label: 'الموردون',    icon: 'business',       route: '/suppliers' },
  { label: 'التقارير',    icon: 'bar-chart',      route: '/reports'   },
  { label: 'الفواتير',    icon: 'receipt',        route: '/invoices'  },
  { label: 'الصلاحيات',   icon: 'shield',         route: '/roles'     },
  { label: 'الإعدادات',   icon: 'settings',       route: '/settings'  },
] as const;

function NavItem({
  label, icon, active, onPress, isDark,
}: {
  label: string; icon: string; active: boolean; onPress: () => void; isDark: boolean;
}) {
  const colors = useAppTheme();

  // Light mode: white text on colored bg  |  Dark mode: colored accent on dark bg
  const textColor   = active
    ? (isDark ? colors.primary : colors.secondary)
    : (isDark ? colors.textSecondary : 'rgba(255,255,255,0.75)');

  const activeBg    = isDark
    ? `${colors.primary}20`          // subtle tint on dark
    : `${colors.secondary}20`;       // subtle gold tint on colored

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.navItem, active && { backgroundColor: activeBg }]}
    >
      <Ionicons
        name={(active ? icon : `${icon}-outline`) as any}
        size={20}
        color={textColor}
      />
      <Text style={[styles.navLabel, { color: textColor }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

import { WebTopbar } from './WebTopbar';

export function WebSidebar({ children, title }: { children: React.ReactNode; title?: string }) {
  const colors   = useAppTheme();
  const { theme } = useSettingsStore();
  const isDark   = theme === 'dark';
  const router   = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  // Light mode → brand primary bg (pink/blue/etc.)
  // Dark mode  → dark surface bg with brand accent for active items
  const sidebarBg  = isDark ? colors.surface  : colors.primary;
  const borderColor = isDark ? colors.borderLight : 'rgba(255,255,255,0.1)';
  const logoColor  = isDark ? colors.primary   : '#EFC84A';
  const subColor   = isDark ? colors.textTertiary : 'rgba(255,255,255,0.6)';
  const nameColor  = isDark ? colors.textPrimary  : '#FFFFFF';
  const emailColor = isDark ? colors.textTertiary : 'rgba(255,255,255,0.5)';
  const iconBg     = isDark ? `${colors.primary}25` : 'rgba(239,200,74,0.2)';

  const isActive = (route: string) => {
    if (route === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(route);
  };

  const navigate = (route: string) => {
    // Map routes to expo-router paths
    const routeMap: Record<string, string> = {
      '/':          '/(tabs)/',
      '/products':  '/(tabs)/products',
      '/sales':     '/(tabs)/sales',
      '/customers': '/(tabs)/customers',
    };
    router.push((routeMap[route] ?? route) as any);
  };

  return (
    <View style={styles.root}>
      {/* ── Fixed Sidebar ─────────────────────────────────── */}
      <View style={[styles.sidebar, {
        backgroundColor: sidebarBg,
        borderRightWidth: isDark ? 1 : 0,
        borderRightColor: isDark ? colors.borderLight : 'transparent',
        ...Platform.select({
          web: { boxShadow: `4px 0 24px ${isDark ? '#00000040' : colors.primary + '40'}` } as any,
        }),
      }]}>
        {/* Logo */}
        <View style={[styles.logoRow, { borderBottomColor: borderColor }]}>
          <View>
            <Text style={[styles.logoTitle, { color: logoColor }]}>مكتبة ريما</Text>
            <Text style={[styles.logoSub,   { color: subColor }]}>نظام الإدارة</Text>
          </View>
          <View style={[styles.logoIcon, { backgroundColor: iconBg }]}>
            <Ionicons name="book-outline" size={18} color={logoColor} />
          </View>
        </View>

        {/* Nav */}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: spacing[2], gap: 2 }}
        >
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.route}
              {...item}
              isDark={isDark}
              active={isActive(item.route)}
              onPress={() => navigate(item.route)}
            />
          ))}
        </ScrollView>

        {/* User footer */}
        <View style={[styles.userFooter, { borderTopColor: borderColor }]}>
          <View style={styles.userRow}>
            <View style={[styles.avatar, { backgroundColor: iconBg }]}>
              <Text style={[styles.avatarText, { color: logoColor }]}>
                {user?.name?.charAt(0) ?? 'ر'}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={[styles.userName, { color: nameColor }]} numberOfLines={1}>{user?.name}</Text>
              <Text style={[styles.userEmail, { color: emailColor }]} numberOfLines={1}>{user?.email}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => { logout(); router.replace('/(auth)/login'); }}
            style={styles.logoutBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={15} color={emailColor} />
            <Text style={[styles.logoutText, { color: emailColor }]}>تسجيل الخروج</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Main content area ─────────────────────────────── */}
      <View style={[styles.content, { backgroundColor: colors.background }]}>
        <WebTopbar title={title} />
        <View style={{ flex: 1, overflow: 'hidden' }}>
          {children}
        </View>
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────
// Note: sidebar backgroundColor is applied inline via useAppTheme()

const styles = StyleSheet.create({
  root: {
    flex:          1,
    flexDirection: 'row',
  },
  sidebar: {
    width:         256,
    flexDirection: 'column',
  },
  logoRow: {
    flexDirection:    'row',
    alignItems:       'center',
    justifyContent:   'flex-end',
    gap:              spacing[3],
    paddingHorizontal: spacing[5],
    paddingTop:       spacing[5],
    paddingBottom:    spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  logoIcon: {
    width:         36,
    height:        36,
    borderRadius:  12,
    alignItems:    'center',
    justifyContent: 'center',
  },
  logoTitle: {
    ...textStyles.labelLarge,
    textAlign: 'right',
  },
  logoSub: {
    ...textStyles.caption,
    textAlign: 'right',
    marginTop: 2,
  },
  navItem: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical:   spacing[2.5],
    borderRadius:      12,
    marginHorizontal:  spacing[3],
    justifyContent:    'flex-end',
  },
  navLabel: {
    ...textStyles.labelMedium,
    textAlign: 'right',
  },
  // User footer
  userFooter: {
    borderTopWidth:   1,
    borderTopColor:   'rgba(255,255,255,0.1)',
    paddingHorizontal: spacing[4],
    paddingVertical:  spacing[4],
    gap:              spacing[2],
  },
  userRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           spacing[3],
    justifyContent: 'flex-end',
  },
  avatar: {
    width:         36,
    height:        36,
    borderRadius:  18,
    alignItems:    'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontWeight: 'bold',
    fontSize:   14,
  },
  userName: {
    ...textStyles.labelMedium,
  },
  userEmail: {
    ...textStyles.caption,
  },
  logoutBtn: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius:   12,
    justifyContent: 'flex-end',
  },
  logoutText: {
    ...textStyles.caption,
  },
  // Content
  content: {
    flex:       1,
    overflow:   'hidden',
  },
});
