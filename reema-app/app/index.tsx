/**
 * Root index — show custom splash then redirect
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { AppLogo } from '@/components/ui/AppLogo';
import Animated from 'react-native-reanimated';
import { useFadeIn } from '@/utils/animations';

export default function Index() {
  const { isAuthenticated } = useAuthStore();
  const [ready, setReady] = useState(false);
  const fadeAnim = useFadeIn(0);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1800);
    return () => clearTimeout(t);
  }, []);

  if (ready) {
    return <Redirect href={isAuthenticated ? '/(tabs)/' : '/(auth)/login'} />;
  }

  return (
    <View style={styles.container}>
      <Animated.View style={[fadeAnim, styles.content]}>
        <AppLogo size={120} mono />
        <Text style={styles.name}>مكتبة ريما</Text>
        <Text style={styles.sub}>نظام إدارة المبيعات والمخزون</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: '#C7005A',
    alignItems:      'center',
    justifyContent:  'center',
  },
  content: {
    alignItems: 'center',
    gap:        16,
  },
  name: {
    fontSize:    32,
    fontWeight:  '700',
    color:       '#FFFFFF',
    marginTop:   8,
    letterSpacing: 1,
  },
  sub: {
    fontSize:  14,
    color:     'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
});
