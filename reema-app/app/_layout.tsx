/**
 * Root Layout — Sets up providers, fonts, and splash screen
 */

import '../global.css';
import { useEffect } from 'react';
import { Stack }     from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nManager } from 'react-native';
import { AppThemeProvider } from '@/theme/themeContext';
import { setupNotificationListeners } from '@/services/notification.service';
import { useSettingsStore } from '@/store/settingsStore';
import { NotificationBanner } from '@/components/ui/NotificationBanner';
import { useNotificationStore } from '@/store/notificationStore';

// Hide non-critical warnings
LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
]);

// Force RTL
I18nManager.forceRTL(true);

// Keep splash visible until fonts load
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry:              2,
      staleTime:          5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function ThemedStatusBar() {
  const { theme } = useSettingsStore();
  return (
    <StatusBar 
      style={theme === 'dark' ? 'light' : 'dark'} 
      backgroundColor="transparent"
      translucent
    />
  );
}

function AppNotificationBanner() {
  const { current, dismiss } = useNotificationStore();
  return <NotificationBanner notification={current} onDismiss={dismiss} />;
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
    
    // Setup notification listeners
    const cleanup = setupNotificationListeners(
      (notification) => {
        // Handle notification received while app is open
        console.log('Notification received:', notification);
      },
      (response) => {
        // Handle user interaction with notification
        console.log('Notification tapped:', response);
        // TODO: Navigate to relevant screen based on notification type
      }
    );

    return cleanup;
  }, []);

  return (
    // @ts-ignore — children prop typing issue with older gesture handler
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <QueryClientProvider client={queryClient}>
            <ThemedStatusBar />
            <AppNotificationBanner />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index"            options={{ headerShown: false }} />
              <Stack.Screen name="(auth)"           options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)"           options={{ headerShown: false }} />
              <Stack.Screen name="products/[id]"    options={{ presentation: 'card' }} />
              <Stack.Screen name="products/form"    options={{ presentation: 'card' }} />
              <Stack.Screen name="customers/[id]"   options={{ presentation: 'card' }} />
              <Stack.Screen name="customers/form"   options={{ presentation: 'card' }} />
              <Stack.Screen name="suppliers"         options={{ presentation: 'card' }} />
              <Stack.Screen name="suppliers/[id]"   options={{ presentation: 'card' }} />
              <Stack.Screen name="suppliers/form"   options={{ presentation: 'card' }} />
              <Stack.Screen name="invoices/[id]"    options={{ presentation: 'card' }} />
              <Stack.Screen name="invoices"         options={{ presentation: 'card' }} />
              <Stack.Screen name="inventory"        options={{ presentation: 'card' }} />
              <Stack.Screen name="reports"          options={{ presentation: 'card' }} />
              <Stack.Screen name="reports-detailed" options={{ presentation: 'card' }} />
              <Stack.Screen name="notifications-history" options={{ presentation: 'card' }} />
              <Stack.Screen name="barcode-scanner"  options={{ presentation: 'fullScreenModal', headerShown: false }} />
              <Stack.Screen name="roles"            options={{ presentation: 'card' }} />
              <Stack.Screen name="settings"         options={{ presentation: 'card' }} />
              <Stack.Screen name="profile"          options={{ presentation: 'card' }} />
            </Stack>
          </QueryClientProvider>
        </AppThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
