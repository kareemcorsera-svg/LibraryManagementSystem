/**
 * Register Screen — Web Desktop Version (reema-app)
 * Mirrors login.web.tsx layout — two-column design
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
import { useAppTheme }         from '@/theme/themeContext';
import { useAuthStore }        from '@/store/authStore';
import { textStyles }          from '@/theme/typography';
import { spacing }             from '@/theme/spacing';

const schema = z.object({
  fullName:        z.string().min(3, 'الاسم الكامل 3 أحرف على الأقل'),
  username:        z.string().min(3, 'اسم المستخدم 3 أحرف على الأقل')
                    .regex(/^[a-zA-Z0-9_]+$/, 'أحرف إنجليزية وأرقام وشرطة سفلية فقط'),
  email:           z.string().email('البريد الإلكتروني غير صحيح'),
  phoneNumber:     z.string().optional(),
  password:        z.string().min(6, 'كلمة المرور 6 أحرف على الأقل'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتين',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;
const SECONDARY = '#EFC84A';

export default function RegisterWebScreen() {
  const colors  = useAppTheme();
  const PRIMARY = colors.primary;
  const router  = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();

  const rootBg      = colors.background;
  const formBg      = colors.surface;
  const titleColor  = colors.textPrimary;
  const subColor    = colors.textSecondary;
  const labelColor  = colors.textSecondary;
  const inputBg     = colors.surfaceSubtle;
  const inputBorder = colors.border;
  const inputColor  = colors.textPrimary;

  const [showPass, setShowPass]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    clearError();
    setServerError('');
    try {
      await register({
        fullName:    data.fullName,
        username:    data.username,
        email:       data.email,
        phoneNumber: data.phoneNumber,
        password:    data.password,
        roleId:      3,
      });
      router.replace('/(tabs)/');
    } catch (err: any) {
      setServerError(err.message ?? 'حدث خطأ أثناء إنشاء الحساب');
    }
  };

  const Field = ({
    label, name, placeholder, keyboardType, secureEntry,
    showToggle, onToggle, error, autoCapitalize,
  }: any) => (
    <View style={[s.fieldGroup]}>
      <Text style={[s.label, { color: labelColor }]}>{label}</Text>
      <View style={s.passRow}>
        <Controller
          control={control} name={name}
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value ?? ''}
              onChangeText={onChange}
              placeholder={placeholder}
              placeholderTextColor={colors.textTertiary}
              secureTextEntry={secureEntry}
              autoCapitalize={autoCapitalize ?? 'sentences'}
              keyboardType={keyboardType ?? 'default'}
              style={[s.input, {
                backgroundColor: inputBg,
                borderColor: error ? colors.error : inputBorder,
                color: inputColor,
                paddingLeft: showToggle ? 44 : undefined,
              }]}
            />
          )}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} style={s.eyeBtn}>
            <Ionicons name={secureEntry ? 'eye-outline' : 'eye-off-outline'} size={16} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={[s.fieldError, { color: colors.error }]}>{error}</Text>}
    </View>
  );

  return (
    <View style={[s.root, { backgroundColor: rootBg }]}>
      <View style={s.card}>

        {/* ── Brand Panel ──────────────────────────────────── */}
        <View style={[s.brandPanel, { backgroundColor: PRIMARY }]}>
          <View style={s.circleTopLeft} />
          <View style={s.circleBottomRight} />

          <View style={s.logoRow}>
            <View>
              <Text style={s.logoTitle}>مكتبة ريما</Text>
              <Text style={s.logoSubtitle}>Al-Kafr · Al-Suwayda · Syria</Text>
            </View>
            <View style={s.logoIconBox}>
              <Ionicons name="person-add-outline" size={22} color={SECONDARY} />
            </View>
          </View>

          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={s.headline}>{'انضم إلى\nفريق ريما'}</Text>
            <Text style={s.subheadline}>
              أنشئ حسابك للوصول إلى نظام إدارة المبيعات والمخزون والعملاء.
            </Text>
          </View>

          <View style={s.statsCard}>
            <View style={s.statsIconBox}>
              <Ionicons name="shield-checkmark-outline" size={20} color={SECONDARY} />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.statsTitle}>وصول آمن</Text>
              <Text style={s.statsSub}>حساب محمي بتشفير BCrypt</Text>
            </View>
          </View>
        </View>

        {/* ── Form Panel ───────────────────────────────────── */}
        <View style={[s.formPanel, { backgroundColor: formBg }]}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            <Text style={[s.formTitle, { color: titleColor }]}>إنشاء حساب جديد</Text>
            <Text style={[s.formSubtitle, { color: subColor }]}>أدخل بياناتك لإنشاء حسابك في نظام مكتبة ريما</Text>

            {(serverError !== '' || error) && (
              <View style={[s.errorBox, { backgroundColor: colors.errorLight }]}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
                <Text style={[s.errorText, { color: colors.errorDark }]}>{serverError || error}</Text>
              </View>
            )}

            <Field label="الاسم الكامل"          name="fullName"        placeholder="مثال: ريما العلي"     autoCapitalize="words"  error={errors.fullName?.message} />
            <Field label="اسم المستخدم"           name="username"        placeholder="reema_2024"           autoCapitalize="none"   error={errors.username?.message} />
            <Field label="البريد الإلكتروني"      name="email"           placeholder="example@reema.sy"     keyboardType="email-address" autoCapitalize="none" error={errors.email?.message} />
            <Field label="رقم الهاتف (اختياري)"  name="phoneNumber"     placeholder="+963 93 xxx xxxx"     keyboardType="phone-pad" error={undefined} />
            <Field label="كلمة المرور"             name="password"        placeholder="8 أحرف على الأقل"   secureEntry={!showPass}    showToggle onToggle={() => setShowPass(v => !v)} error={errors.password?.message} />
            <Field label="تأكيد كلمة المرور"      name="confirmPassword" placeholder="أعد إدخال كلمة المرور" secureEntry={!showConfirm} showToggle onToggle={() => setShowConfirm(v => !v)} error={errors.confirmPassword?.message} />

            {/* Submit */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
              style={[{
                height: 48, backgroundColor: PRIMARY, borderRadius: 12,
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                gap: spacing[2], marginBottom: spacing[4],
                opacity: isLoading ? 0.7 : 1,
                ...Platform.select({ web: { boxShadow: `0 4px 14px ${PRIMARY}55` } as any }),
              }]}
              activeOpacity={0.85}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
              <Text style={[s.submitText, { color: colors.primaryContrast }]}>
                {isLoading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
              </Text>            </TouchableOpacity>

            {/* Back to login */}
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login')}
              style={{ alignItems: 'center' }}
            >
              <Text style={[s.registerText, { color: colors.textTertiary }]}>
                لديك حساب بالفعل؟{' '}
                <Text style={{ color: PRIMARY, fontWeight: '600' }}>تسجيل الدخول</Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[6] },
  card:       { flexDirection: 'row', width: '100%', maxWidth: 960, borderRadius: 24, overflow: 'hidden',
                ...Platform.select({ web: { boxShadow: '0 8px 40px rgba(0,0,0,0.12)', borderWidth: 1, borderColor: '#E5E7EB' } as any }) },
  brandPanel: { flex: 1, padding: spacing[10], justifyContent: 'space-between', overflow: 'hidden', minHeight: 560 },
  circleTopLeft:    { position: 'absolute', top: -60, left: -60, width: 256, height: 256, borderRadius: 128, backgroundColor: 'rgba(255,255,255,0.05)' },
  circleBottomRight:{ position: 'absolute', bottom: -40, right: -40, width: 192, height: 192, borderRadius: 96, backgroundColor: 'rgba(239,200,74,0.1)' },
  logoRow:    { flexDirection: 'row', alignItems: 'center', gap: spacing[3], justifyContent: 'flex-end' },
  logoIconBox:{ width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(239,200,74,0.2)', alignItems: 'center', justifyContent: 'center' },
  logoTitle:  { fontSize: 18, fontWeight: 'bold', color: SECONDARY, textAlign: 'right' },
  logoSubtitle:{ fontSize: 11, color: 'rgba(255,255,255,0.6)', textAlign: 'right', marginTop: 2 },
  headline:   { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'right', lineHeight: 40, marginBottom: spacing[3] },
  subheadline:{ fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'right', lineHeight: 20, maxWidth: 280, alignSelf: 'flex-end' },
  statsCard:  { flexDirection: 'row', alignItems: 'center', gap: spacing[3], backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: spacing[4], justifyContent: 'flex-end' },
  statsIconBox:{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(239,200,74,0.2)', alignItems: 'center', justifyContent: 'center' },
  statsTitle: { fontSize: 14, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'right' },
  statsSub:   { fontSize: 12, color: 'rgba(255,255,255,0.6)', textAlign: 'right' },
  formPanel:  { flex: 1, padding: spacing[8] },
  formTitle:  { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginBottom: spacing[1] },
  formSubtitle:{ fontSize: 13, textAlign: 'right', marginBottom: spacing[5] },
  errorBox:   { flexDirection: 'row', alignItems: 'center', gap: spacing[2], borderRadius: 12, padding: spacing[3], marginBottom: spacing[4] },
  errorText:  { fontSize: 13, textAlign: 'right', flex: 1 },
  fieldGroup: { marginBottom: spacing[4], gap: spacing[1.5] },
  label:      { fontSize: 13, fontWeight: '500', textAlign: 'right' },
  input:      { height: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: spacing[4], fontSize: 14, textAlign: 'right', outlineStyle: 'none' } as any,
  passRow:    { position: 'relative' },
  eyeBtn:     { position: 'absolute', left: 12, top: 14 },
  fieldError: { fontSize: 12, textAlign: 'right' },
  submitText: { fontSize: 15, fontWeight: '600' },
  registerText:{ fontSize: 13, textAlign: 'center' },
});
