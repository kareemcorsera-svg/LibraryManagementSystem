/**
 * Login Screen — مكتبة ريما
 * Premium sign-in with brand gradient
 */

import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, Image, Modal,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { useRouter }           from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver }         from '@hookform/resolvers/zod';
import { z }                   from 'zod';
import Animated                from 'react-native-reanimated';
import { LinearGradient }      from 'expo-linear-gradient';
import { Ionicons }            from '@expo/vector-icons';
import { useSafeAreaInsets }   from 'react-native-safe-area-context';
import { StatusBar }           from 'expo-status-bar';
import { useAuthStore }        from '@/store/authStore';
import { Button }              from '@/components/ui/Button';
import { PasswordInput }       from '@/components/ui/PasswordInput';
import { Input }               from '@/components/ui/Input';
import { textStyles }          from '@/theme/typography';
import { spacing }             from '@/theme/spacing';
import { componentRadius }     from '@/theme/radius';
import { shadows }             from '@/theme/shadows';
import { useFadeIn, useSlideUp } from '@/utils/animations';
import { STORE_INFO }          from '@/constants';
import { AppLogo }             from '@/components/ui/AppLogo';
import { useAppTheme } from '@/theme/themeContext';

// ── Validation ────────────────────────────────────────────────
const schema = z.object({
  email:    z.string().min(1, 'هذا الحقل مطلوب'), // Accept username or email
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});
type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const colors = useAppTheme();
  const router   = useRouter();
  const insets   = useSafeAreaInsets();
  const { login, isLoading, error, clearError } = useAuthStore();

  // Animations
  const logoAnim  = useFadeIn(100);
  const formAnim  = useSlideUp(300, 30);
  const hintAnim  = useFadeIn(600);

  // ── Admin secret login (5 taps on logo) ──────────────────
  const tapCount   = useRef(0);
  const tapTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminUser, setAdminUser]   = useState('');
  const [adminPass, setAdminPass]   = useState('');
  const [adminError, setAdminError] = useState('');

  const handleLogoTap = () => {
    tapCount.current += 1;
    if (tapTimer.current) clearTimeout(tapTimer.current);
    if (tapCount.current >= 5) {
      tapCount.current = 0;
      setAdminModalOpen(true);
      setAdminUser(''); setAdminPass(''); setAdminError('');
    } else {
      tapTimer.current = setTimeout(() => { tapCount.current = 0; }, 2000);
    }
  };

  const handleAdminLogin = async () => {
    setAdminError('');
    try {
      await login(adminUser, adminPass);
      setAdminModalOpen(false);
      router.replace('/(tabs)/');
    } catch {
      setAdminError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    clearError();
    // Block admin from logging in via the regular form
    const identifier = data.email.toLowerCase().trim();
    if (identifier === 'admin' || identifier === 'admin@reema-library.sy') {
      return; // silently ignore — admin uses the secret login
    }
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)/');
    } catch { /* error shown via store */ }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style={colors.background === '#111827' ? 'light' : 'dark'} />

      {/* Gradient background — top 45% */}
      <LinearGradient
        colors={[colors.primaryDark, colors.primary, colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '45%' }}
      />

      {/* Dark mode: fill the bottom half so no white shows */}
      <View style={{
        position:        'absolute',
        top:             '45%',
        left:            0,
        right:           0,
        bottom:          0,
        backgroundColor: colors.background,
      }} />

      <ScrollView
        contentContainerStyle={{
          flexGrow:          1,
          paddingTop:        insets.top + spacing[6],
          paddingBottom:     insets.bottom + spacing[6],
          paddingHorizontal: spacing[5],
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand section ─────────────────────────────────── */}
        <Animated.View
          style={[
            logoAnim,
            { alignItems: 'center', marginBottom: spacing[8] },
          ]}
        >
          {/* Logo — tap 5 times for admin login */}
          <TouchableOpacity onPress={handleLogoTap} activeOpacity={1}>
            <AppLogo size={100} mono />
          </TouchableOpacity>

          <Text style={[
            textStyles.displayMedium,
            { color: colors.primaryContrast, marginBottom: spacing[1], marginTop: spacing[3] },
          ]}>
            {STORE_INFO.nameAr}
          </Text>
          <Text style={[textStyles.bodySmall, { color: 'rgba(255,255,255,0.75)' }]}>
            نظام إدارة المبيعات والمخزون
          </Text>
        </Animated.View>

        {/* ── Login card ────────────────────────────────────── */}
        <Animated.View style={formAnim}>
          <View style={{
            backgroundColor: colors.surface,
            borderRadius:    componentRadius.modal,
            padding:         spacing[6],
            ...shadows.xl,
          }}>
            <Text style={[textStyles.h3, { color: colors.textPrimary, textAlign: 'center', marginBottom: spacing[1] }]}>
              تسجيل الدخول
            </Text>
            <Text style={[textStyles.bodySmall, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[6] }]}>
              أدخل بيانات حسابك للمتابعة
            </Text>

            {/* Error banner */}
            {error && (
              <View style={{
                flexDirection:   'row',
                alignItems:      'center',
                gap:             spacing[2],
                backgroundColor: colors.errorLight,
                borderRadius:    componentRadius.buttonSm,
                padding:         spacing[3],
                marginBottom:    spacing[4],
              }}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                <Text style={[textStyles.bodySmall, { color: colors.errorDark, flex: 1, textAlign: 'right' }]}>
                  {error}
                </Text>
              </View>
            )}

            {/* Email */}
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="البريد الإلكتروني أو اسم المستخدم"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="اسم المستخدم أو البريد الإلكتروني"
                  error={errors.email?.message}
                  required
                  rightIcon={<Ionicons name="mail-outline" size={18} color={colors.textTertiary} />}
                  containerStyle={{ marginBottom: spacing[4] }}
                />
              )}
            />

            {/* Password */}
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <PasswordInput
                  label="كلمة المرور"
                  value={value}
                  onChangeText={onChange}
                  autoComplete="password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  required
                  containerStyle={{ marginBottom: spacing[6] }}
                />
              )}
            />

            {/* Submit */}
            <Button
              label="دخول"
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              icon={<Ionicons name="arrow-back-outline" size={20} color={colors.primaryContrast} />}
              iconPosition="left"
            />

            {/* Forgot password */}
            <TouchableOpacity style={{ marginTop: spacing[4], alignItems: 'center' }}>
              <Text style={[textStyles.labelMedium, { color: colors.primary }]}>
                نسيت كلمة المرور؟
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              gap: spacing[3], marginTop: spacing[5],
            }}>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.borderLight }} />
              <Text style={[textStyles.caption, { color: colors.textTertiary }]}>أو</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.borderLight }} />
            </View>

            {/* Register button */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/register')}
              activeOpacity={0.8}
              style={{
                marginTop:       spacing[4],
                height:          48,
                borderRadius:    componentRadius.button,
                borderWidth:     1.5,
                borderColor:     colors.primary,
                alignItems:      'center',
                justifyContent:  'center',
                flexDirection:   'row',
                gap:             spacing[2],
              }}
            >
              <Ionicons name="person-add-outline" size={18} color={colors.primary} />
              <Text style={[textStyles.labelLarge, { color: colors.primary }]}>
                إنشاء حساب جديد
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Footer */}
        <Animated.View style={[hintAnim, { marginTop: spacing[6] }]}>
          <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
            مكتبة ريما © {new Date().getFullYear()} — {STORE_INFO.address}
          </Text>
        </Animated.View>
      </ScrollView>

      {/* ── Admin Secret Login Modal ───────────────────────── */}
      <Modal
        visible={adminModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAdminModalOpen(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: spacing[6] }}
          activeOpacity={1}
          onPress={() => setAdminModalOpen(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius:    componentRadius.modal,
              padding:         spacing[6],
              gap:             spacing[4],
              ...shadows.xl,
            }}>
              {/* Header */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <TouchableOpacity onPress={() => setAdminModalOpen(false)}>
                  <Ionicons name="close" size={22} color={colors.textSecondary} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                  <Text style={[textStyles.h4, { color: colors.textPrimary }]}>دخول المدير</Text>
                  <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
                </View>
              </View>

              <Input
                label="اسم المستخدم"
                value={adminUser}
                onChangeText={setAdminUser}
                placeholder="admin"
                autoCapitalize="none"
              />
              <PasswordInput
                label="كلمة المرور"
                value={adminPass}
                onChangeText={setAdminPass}
                placeholder="••••••••"
              />

              {adminError ? (
                <Text style={[textStyles.caption, { color: colors.error, textAlign: 'center' }]}>
                  {adminError}
                </Text>
              ) : null}

              <Button
                label="دخول"
                onPress={handleAdminLogin}
                variant="primary"
                fullWidth
                loading={isLoading}
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}
