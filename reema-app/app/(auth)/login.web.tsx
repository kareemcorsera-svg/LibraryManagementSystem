/**
 * Login Screen — Web Desktop Version
 * Matches rima-library-system.pages.dev exactly
 * Two-column: Brand panel (right) + Form panel (left)
 */

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Platform, ScrollView,
} from 'react-native';
import { useRouter }           from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver }         from '@hookform/resolvers/zod';
import { z }                   from 'zod';
import { Ionicons }            from '@expo/vector-icons';
import { useAuthStore }        from '@/store/authStore';
import { useAppTheme }         from '@/theme/themeContext';
import { textStyles }          from '@/theme/typography';
import { spacing }             from '@/theme/spacing';

const schema = z.object({
  email:    z.string().min(1, 'أدخل اسم المستخدم'),
  password: z.string().min(1, 'أدخل كلمة المرور'),
  remember: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

const SECONDARY = '#EFC84A'; // gold accent — always fixed

export default function LoginWebScreen() {
  const colors  = useAppTheme();
  const PRIMARY = colors.primary;
  const isDark  = colors.background !== '#FAFAFB' && colors.background !== '#FFFFFF';

  // Dynamic values based on theme
  const rootBg      = colors.background;
  const formBg      = colors.surface;
  const titleColor  = colors.textPrimary;
  const subColor    = colors.textSecondary;
  const labelColor  = colors.textSecondary;
  const inputBg     = colors.surfaceSubtle;
  const inputBorder = colors.border;
  const inputColor  = colors.textPrimary;
  const divLine     = colors.borderLight;
  const divText     = colors.textTertiary;
  const remLabel    = colors.textSecondary;
  const checkBorder = colors.border;
  const router   = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [showPass, setShowPass] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver:      zodResolver(schema),
    defaultValues: { email: 'admin@reema.sy', password: 'admin123' },
  });

  const onSubmit = async (data: FormData) => {
    clearError();
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)/');
    } catch {}
  };

  return (
    <View style={[s.root, { backgroundColor: rootBg }]}>
      {/* ── Card container ─────────────────────────────────── */}
      <View style={s.card}>

        {/* ── Brand Panel (right side) ────────────────────── */}
        <View style={[s.brandPanel, { backgroundColor: PRIMARY }]}>
          {/* Decorative circles */}
          <View style={s.circleTopLeft} />
          <View style={s.circleBottomRight} />

          {/* Logo */}
          <View style={s.logoRow}>
            <View>
              <Text style={s.logoTitle}>مكتبة ريما</Text>
              <Text style={s.logoSubtitle}>Al-Kafr · Al-Suwayda · Syria</Text>
            </View>
            <View style={s.logoIconBox}>
              <Ionicons name="book-outline" size={22} color={SECONDARY} />
            </View>
          </View>

          {/* Headline */}
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={s.headline}>
              {'الإدارة الذكية\nلمكتبتك'}
            </Text>
            <Text style={s.subheadline}>
              تتبع المبيعات، المخزون، العملاء والتقارير — كل شيء في مكان واحد.
            </Text>
          </View>

          {/* Stats card */}
          <View style={s.statsCard}>
            <View style={s.statsIconBox}>
              <Text style={{ fontSize: 20 }}>📊</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.statsTitle}>إحصائيات فورية</Text>
              <Text style={s.statsSub}>تتبع مبيعاتك لحظة بلحظة</Text>
            </View>
          </View>
        </View>

        {/* ── Form Panel (left side) ──────────────────────── */}
        <View style={[s.formPanel, { backgroundColor: formBg }]}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[s.formTitle, { color: titleColor }]}>تسجيل الدخول</Text>
            <Text style={[s.formSubtitle, { color: subColor }]}>مرحباً بك مجدداً في نظام إدارة مكتبة ريما</Text>

            {/* Error */}
            {error && (
              <View style={[s.errorBox, { backgroundColor: colors.errorLight }]}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
                <Text style={[s.errorText, { color: colors.errorDark }]}>{error}</Text>
              </View>
            )}

            {/* Email */}
            <View style={s.fieldGroup}>
              <Text style={[s.label, { color: labelColor }]}>اسم المستخدم</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="أدخل اسم المستخدم"
                    placeholderTextColor={colors.textTertiary}
                    autoCapitalize="none"
                    style={[s.input, { backgroundColor: inputBg, borderColor: inputBorder, color: inputColor }, errors.email && { borderColor: colors.error }]}
                  />
                )}
              />
              {errors.email && <Text style={[s.fieldError, { color: colors.error }]}>{errors.email.message}</Text>}
            </View>

            {/* Password */}
            <View style={s.fieldGroup}>
              <Text style={[s.label, { color: labelColor }]}>كلمة المرور</Text>
              <View style={s.passRow}>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textTertiary}
                      secureTextEntry={!showPass}
                      style={[s.input, s.passInput, { backgroundColor: inputBg, borderColor: inputBorder, color: inputColor }, errors.password && { borderColor: colors.error }]}
                    />
                  )}
                />
                <TouchableOpacity
                  onPress={() => setShowPass(v => !v)}
                  style={s.eyeBtn}
                >
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={16}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={[s.fieldError, { color: colors.error }]}>{errors.password.message}</Text>}
            </View>

            {/* Remember + Forgot */}
            <View style={s.rememberRow}>
              <TouchableOpacity>
                <Text style={[s.forgotText, { color: PRIMARY }]}>نسيت كلمة المرور؟</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1.5] }}>
                <Text style={[s.rememberLabel, { color: remLabel }]}>تذكرني</Text>
                <Controller
                  control={control}
                  name="remember"
                  render={({ field: { onChange, value } }) => (
                    <TouchableOpacity
                      onPress={() => onChange(!value)}
                      style={[s.checkbox, { borderColor: checkBorder }, value && { backgroundColor: PRIMARY, borderColor: PRIMARY }]}
                    >
                      {value && <Ionicons name="checkmark" size={12} color="#fff" />}
                    </TouchableOpacity>
                  )}
                />
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
              style={[{
                height:          48,
                backgroundColor: PRIMARY,
                borderRadius:    12,
                flexDirection:   'row',
                alignItems:      'center',
                justifyContent:  'center',
                gap:             spacing[2],
                marginBottom:    spacing[6],
                opacity:         isLoading ? 0.7 : 1,
                ...Platform.select({
                  web: { boxShadow: `0 4px 14px ${PRIMARY}55` } as any,
                }),
              }]}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <Text style={[s.submitText, { color: colors.primaryContrast }]}>جاري الدخول...</Text>
              ) : (
                <>
                  <Ionicons name="arrow-back" size={18} color="#fff" />
                  <Text style={[s.submitText, { color: colors.primaryContrast }]}>دخول إلى النظام</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={s.dividerRow}>
              <View style={[s.dividerLine, { backgroundColor: divLine }]} />
              <Text style={[s.dividerText, { color: divText }]}>الوصول السريع</Text>
              <View style={[s.dividerLine, { backgroundColor: divLine }]} />
            </View>

            {/* Quick access — fingerprint */}
            <View style={{ alignItems: 'center', marginBottom: spacing[4] }}>
              <TouchableOpacity style={[s.fingerprintBtn, { borderColor: divLine, backgroundColor: inputBg }]}>
                <Ionicons name="finger-print-outline" size={18} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>

            <Text style={[s.registerText, { color: colors.textTertiary }]}>
              ليس لديك حساب؟{' '}
              <Text
                style={{ color: PRIMARY, fontWeight: '600' }}
                onPress={() => router.push('/(auth)/register')}
              >
                إنشاء حساب جديد
              </Text>
            </Text>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────
// Static styles only — colors that depend on theme are applied inline
const s = StyleSheet.create({
  root: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    padding:        spacing[6],
  },
  card: {
    flexDirection:  'row',
    width:          '100%',
    maxWidth:       900,
    borderRadius:   24,
    overflow:       'hidden',
    ...Platform.select({
      web: {
        boxShadow:   '0 8px 40px rgba(0,0,0,0.12)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
      } as any,
    }),
  },
  brandPanel: {
    flex:          1,
    padding:       spacing[10],
    justifyContent: 'space-between',
    overflow:      'hidden',
    minHeight:     520,
  },
  circleTopLeft: {
    position:        'absolute',
    top:             -60,
    left:            -60,
    width:           256,
    height:          256,
    borderRadius:    128,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  circleBottomRight: {
    position:        'absolute',
    bottom:          -40,
    right:           -40,
    width:           192,
    height:          192,
    borderRadius:    96,
    backgroundColor: 'rgba(239,200,74,0.1)',
  },
  logoRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            spacing[3],
    justifyContent: 'flex-end',
  },
  logoIconBox: {
    width:           48,
    height:          48,
    borderRadius:    16,
    backgroundColor: 'rgba(239,200,74,0.2)',
    alignItems:      'center',
    justifyContent:  'center',
  },
  logoTitle: {
    fontSize:   18,
    fontWeight: 'bold',
    color:      SECONDARY,
    textAlign:  'right',
  },
  logoSubtitle: {
    fontSize:  11,
    color:     'rgba(255,255,255,0.6)',
    textAlign: 'right',
    marginTop: 2,
  },
  headline: {
    fontSize:     30,
    fontWeight:   'bold',
    color:        '#FFFFFF',
    textAlign:    'right',
    lineHeight:   42,
    marginBottom: spacing[3],
  },
  subheadline: {
    fontSize:  14,
    color:     'rgba(255,255,255,0.7)',
    textAlign: 'right',
    lineHeight: 22,
    maxWidth:  280,
    alignSelf: 'flex-end',
  },
  statsCard: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             spacing[3],
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius:    16,
    padding:         spacing[4],
    justifyContent:  'flex-end',
  },
  statsIconBox: {
    width:           40,
    height:          40,
    borderRadius:    12,
    backgroundColor: 'rgba(239,200,74,0.2)',
    alignItems:      'center',
    justifyContent:  'center',
  },
  statsTitle: {
    fontSize:   14,
    fontWeight: 'bold',
    color:      '#FFFFFF',
    textAlign:  'right',
  },
  statsSub: {
    fontSize:  12,
    color:     'rgba(255,255,255,0.6)',
    textAlign: 'right',
  },
  formPanel: {
    flex:    1,
    padding: spacing[10],
  },
  formTitle: {
    fontSize:      24,
    fontWeight:    'bold',
    textAlign:     'right',
    marginBottom:  spacing[1],
  },
  formSubtitle: {
    fontSize:      14,
    textAlign:     'right',
    marginBottom:  spacing[8],
  },
  errorBox: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             spacing[2],
    backgroundColor: '#FEE2E2',
    borderRadius:    12,
    padding:         spacing[3],
    marginBottom:    spacing[4],
  },
  errorText: {
    fontSize:  13,
    color:     '#991B1B',
    textAlign: 'right',
    flex:      1,
  },
  fieldGroup: {
    marginBottom: spacing[5],
    gap:          spacing[1.5],
  },
  label: {
    fontSize:   14,
    fontWeight: '500',
    textAlign:  'right',
  },
  input: {
    height:            48,
    borderWidth:       1,
    borderRadius:      12,
    paddingHorizontal: spacing[4],
    fontSize:          14,
    textAlign:         'right',
    outlineStyle:      'none',
  } as any,
  inputError: {
    borderColor: '#EF4444',
  },
  passRow: {
    position: 'relative',
  },
  passInput: {
    paddingLeft: 44,
  },
  eyeBtn: {
    position: 'absolute',
    left:     12,
    top:      14,
  },
  fieldError: {
    fontSize:  12,
    color:     '#EF4444',
    textAlign: 'right',
  },
  rememberRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    marginBottom:   spacing[6],
  },
  rememberLabel: {
    fontSize: 14,
  },
  checkbox: {
    width:          16,
    height:         16,
    borderRadius:   4,
    borderWidth:    1,
    alignItems:     'center',
    justifyContent: 'center',
  },
  submitText: {
    fontSize:   16,
    fontWeight: '600',
    color:      '#FFFFFF',
  },
  dividerRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            spacing[3],
    marginBottom:   spacing[6],
  },
  dividerLine: {
    flex:    1,
    height:  1,
  },
  dividerText: {
    fontSize:      11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  } as any,
  fingerprintBtn: {
    width:          44,
    height:         44,
    borderRadius:   22,
    borderWidth:    1,
    alignItems:     'center',
    justifyContent: 'center',
  },
  registerText: {
    fontSize:  14,
    textAlign: 'center',
  },
});
