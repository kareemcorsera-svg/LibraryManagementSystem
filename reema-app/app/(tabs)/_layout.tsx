/**
 * Tab / Desktop Layout
 * - Mobile (iOS/Android): Bottom Tab Navigator
 * - Desktop Web (width ≥ 768px): Sidebar + content area, NO tab bar
 */

import React, { useEffect, useState } from 'react';
import { View, Text, useWindowDimensions, Platform, AppState } from 'react-native';
import { Tabs, Slot, Redirect }  from 'expo-router';
import { Ionicons }              from '@expo/vector-icons';
import { useSafeAreaInsets }     from 'react-native-safe-area-context';
import { useAuthStore }          from '@/store/authStore';
import { useCartStore }          from '@/store/cartStore';
import { WebSidebar }            from '@/components/layout/WebSidebar';
import { shadows }               from '@/theme/shadows';
import { useAppTheme }           from '@/theme/themeContext';

// ── Breakpoint ────────────────────────────────────────────────
const DESKTOP_BREAKPOINT = 768;

function useIsDesktop() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= DESKTOP_BREAKPOINT;
}

// ── Tab icon ─────────────────────────────────────────────────
function TabIcon({ name, focused, badge }: { name: string; focused: boolean; badge?: number }) {
  const colors = useAppTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons
        name={(focused ? name : `${name}-outline`) as any}
        size={24}
        color={focused ? colors.primary : colors.textTertiary}
      />
      {badge ? (
        <View style={{
          position:          'absolute',
          top:               -4,
          right:             -8,
          minWidth:          16,
          height:            16,
          borderRadius:      8,
          backgroundColor:   colors.primary,
          alignItems:        'center',
          justifyContent:    'center',
          paddingHorizontal: 3,
        }}>
          <Text style={{ color: colors.primaryContrast, fontSize: 9, fontWeight: 'bold' }}>
            {badge > 9 ? '9+' : badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

// ── Desktop layout — sidebar + Slot ──────────────────────────
function DesktopLayout() {
  return (
    <WebSidebar>
      <Slot />
    </WebSidebar>
  );
}

// ── Sales FAB tab icon ────────────────────────────────────────
function SalesTabIcon({ focused }: { focused: boolean }) {
  const colors = useAppTheme();
  return (
    <View style={{ alignItems: 'center', marginBottom: 14 }}>
      <View style={{
        width:           52,
        height:          52,
        borderRadius:    26,
        backgroundColor: colors.primary,
        alignItems:      'center',
        justifyContent:  'center',
        ...shadows.primary,
      }}>
        <Ionicons name="cart" size={24} color={colors.primaryContrast} />
      </View>
      <Text style={{ color: focused ? colors.primary : colors.textTertiary, fontSize: 10, fontWeight: '600', marginTop: 2 }}>
        البيع
      </Text>
    </View>
  );
}

// ── Mobile layout — bottom tabs ───────────────────────────────
function MobileLayout() {
  const colors = useAppTheme();
  const insets = useSafeAreaInsets();

  // Re-render when app resumes to recalculate safe area insets
  const [resumeKey, setResumeKey] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setResumeKey((k) => k + 1);
      }
    });
    return () => sub.remove();
  }, []);

  const tabBarHeight  = 56;
  const tabBarBottom  = insets.bottom;

  return (
    <Tabs
      key={resumeKey}
      screenOptions={{
        headerShown:            false,
        tabBarStyle: {
          backgroundColor:  colors.surface,
          borderTopColor:   colors.borderLight,
          borderTopWidth:   1,
          height:           tabBarHeight + tabBarBottom,
          paddingBottom:    tabBarBottom || 8,
          paddingTop:       8,
          ...shadows.md,
        },
        tabBarActiveTintColor:   colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: {
          fontSize:   10,
          fontWeight: '600',
          marginTop:  2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title:    'الرئيسية',
          tabBarIcon: ({ focused }) => <TabIcon name="grid" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title:    'المنتجات',
          tabBarIcon: ({ focused }) => <TabIcon name="cube" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="sales"
        options={{
          title: 'البيع',
          tabBarIcon: ({ focused }) => (
            <SalesTabIcon focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title:    'العملاء',
          tabBarIcon: ({ focused }) => <TabIcon name="people" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title:    'المزيد',
          tabBarIcon: ({ focused }) => <TabIcon name="menu" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

// ── Root ──────────────────────────────────────────────────────
export default function TabsLayout() {
  const { isAuthenticated } = useAuthStore();
  const isDesktop           = useIsDesktop();
  const colors              = useAppTheme(); // ensure re-render on theme change

  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  return isDesktop ? <DesktopLayout /> : <MobileLayout />;
}
