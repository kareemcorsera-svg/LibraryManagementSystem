/**
 * Register Screen — مكتبة ريما (Mobile)
 */

import React, { useState } from 'react';
import {
  View, Text, ScrollView,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';import { useRouter }           from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver }         from '@hookform/resolvers/zod';
import { z }                   from 'zod';
import Animated                from 'react-native-reanimated';
import { LinearGradient }      from 'expo-linear-gradient';
import { Ionicons }            from '@expo/vector-icons';
import { useSafeAreaInsets }   from 'react-native-safe-area-context';
import { StatusBar }           from 'expo-status-bar';
import { Button }              from '@/components/ui/Button';
import { PasswordInput }       from '@/components/ui/PasswordInput';
import { Input }               from '@/components/ui/Input';
import { useAppTheme }         from '@/theme/themeContext';
import { useAuthStore }        from '@/store/authStore';
import { textStyles }          from '@/theme/typography';
import { spacing }             from '@/theme/spacing';
import { componentRadius }     from '@/theme/radius';
import { shadows }             from '@/theme/shadows';
import { useFadeIn, useSlideUp } from '@/utils/animations';
import { STORE_INFO }            from '@/constants';

// ── Validation ────────────────────────────────────────────────
const schema = z.object({
  fullName: z
    .string()
    .min(3, 'الاسم الكامل يجب أن يكون 3 أحرف على الأقل')
    .max(150),
  username: z
    .string()
    .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
    .max(80)
    .regex(/^[a-zA-Z0-9_]+$/, 'أحرف إنجليزية وأرقام وشرطة سفلية فقط'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  phoneNumber: z.string().optional(),
  password: z
    .string()
    .min(6, 'كلمة المرور 6 أحرف على الأقل'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتين',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

export default function RegisterScreen() {
  const colors  = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [serverError, setServerError] = useState('');

  const logoAnim = useFadeIn(100);
  const formAnim = useSlideUp(250, 30);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    clearError();
    setServerError('');
    try {
      await register({
        fullName:     data.fullName,
        username:     data.username,
        email:        data.email,
        phoneNumber:  data.phoneNumber,
        password:     data.password,
        roleId:       3, // Cashier by default
      });
      // register() sets isAuthenticated → router redirects automatically
      router.replace('/(tabs)/');
    } catch (err: any) {
      setServerError(err.message ?? 'حدث خطأ أثناء إنشاء الحساب');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />

      {/* Gradient top */}
      <LinearGradient
        colors={[colors.primaryDark, colors.primary, colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '35%' }}
      />
      <View style={{
        position: 'absolute', top: '35%', left: 0, right: 0, bottom: 0,
        backgroundColor: colors.background,
      }} />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + spacing[4],
          paddingBottom: insets.bottom + spacing[6],
          paddingHorizontal: spacing[5],
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand header ──────────────────────────────────── */}
        <Animated.View style={[logoAnim, { alignItems: 'center', marginBottom: spacing[6] }]}>
          <View style={{
            width: 72, height: 72, borderRadius: 36,
            backgroundColor: 'rgba(255,255,255,0.2)',
            alignItems: 'center', justifyContent: 'center',
            marginBottom: spacing[3],
            borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
          }}>
            <Ionicons name="person-add-outline" size={34} color={colors.primaryContrast} />
          </View>
          <Text style={[textStyles.h3, { color: colors.primaryContrast, marginBottom: spacing[1] }]}>
            إنشاء حساب جديد
          </Text>
          <Text style={[textStyles.bodySmall, { color: 'rgba(255,255,255,0.75)' }]}>
            {STORE_INFO.nameAr}
          </Text>
        </Animated.View>

        {/* ── Form card ─────────────────────────────────────── */}
        <Animated.View style={formAnim}>
          <View style={{
            backgroundColor: colors.surface,
            borderRadius: componentRadius.modal,
            padding: spacing[5],
            ...shadows.xl,
          }}>

            {/* Server error */}
            {(serverError !== '' || error) && (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: spacing[2],
                backgroundColor: colors.errorLight, borderRadius: componentRadius.buttonSm,
                padding: spacing[3], marginBottom: spacing[4],
              }}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                <Text style={[textStyles.bodySmall, { color: colors.errorDark, flex: 1, textAlign: 'right' }]}>
                  {serverError || error}
                </Text>
              </View>
            )}

            {/* Full Name */}
            <Controller
              control={control} name="fullName"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="الاسم الكامل"
                  value={value} onChangeText={onChange}
                  placeholder="مثال: ريما العلي"
                  autoComplete="name"
                  error={errors.fullName?.message} required
                  rightIcon={<Ionicons name="person-outline" size={18} color={colors.textTertiary} />}
                  containerStyle={{ marginBottom: spacing[3] }}
                />
              )}
            />

            {/* Username */}
            <Controller
              control={control} name="username"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="اسم المستخدم"
                  value={value} onChangeText={onChange}
                  placeholder="مثال: reema_2024"
                  autoCapitalize="none" autoComplete="username"
                  error={errors.username?.message} required
                  rightIcon={<Ionicons name="at-outline" size={18} color={colors.textTertiary} />}
                  containerStyle={{ marginBottom: spacing[3] }}
                />
              )}
            />

            {/* Email */}
            <Controller
              control={control} name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="البريد الإلكتروني"
                  value={value} onChangeText={onChange}
                  placeholder="example@reema.sy"
                  keyboardType="email-address" autoCapitalize="none"
                  error={errors.email?.message} required
                  rightIcon={<Ionicons name="mail-outline" size={18} color={colors.textTertiary} />}
                  containerStyle={{ marginBottom: spacing[3] }}
                />
              )}
            />

            {/* Phone (optional) */}
            <Controller
              control={control} name="phoneNumber"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="رقم الهاتف (اختياري)"
                  value={value ?? ''} onChangeText={onChange}
                  placeholder="+963 93 xxx xxxx"
                  keyboardType="phone-pad"
                  rightIcon={<Ionicons name="call-outline" size={18} color={colors.textTertiary} />}
                  containerStyle={{ marginBottom: spacing[3] }}
                />
              )}
            />

            {/* Password */}
            <Controller
              control={control} name="password"
              render={({ field: { onChange, value } }) => (
                <PasswordInput
                  label="كلمة المرور"
                  value={value} onChangeText={onChange}
                  placeholder="8 أحرف على الأقل"
                  error={errors.password?.message} required
                  containerStyle={{ marginBottom: spacing[3] }}
                />
              )}
            />

            {/* Confirm Password */}
            <Controller
              control={control} name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <PasswordInput
                  label="تأكيد كلمة المرور"
                  value={value} onChangeText={onChange}
                  placeholder="أعد إدخال كلمة المرور"
                  error={errors.confirmPassword?.message} required
                  containerStyle={{ marginBottom: spacing[5] }}
                />
              )}
            />

            {/* Submit */}
            <Button
              label="إنشاء الحساب"
              onPress={handleSubmit(onSubmit)}
              variant="primary" size="lg" fullWidth
              loading={isLoading}
              icon={<Ionicons name="checkmark-circle-outline" size={20} color={colors.primaryContrast} />}
              iconPosition="left"
            />

            {/* Back to login */}
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginTop: spacing[4], alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: spacing[1] }}
            >
              <Text style={[textStyles.labelMedium, { color: colors.primary }]}>
                لديك حساب؟ تسجيل الدخول
              </Text>
              <Ionicons name="arrow-forward-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Footer */}
        <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing[6] }]}>
          مكتبة ريما © {new Date().getFullYear()} — {STORE_INFO.address}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
