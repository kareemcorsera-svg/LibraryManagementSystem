/**
 * Settings Screen — مكتبة ريما
 * Tabs: account | store | notifications | appearance | tax | security
 * Theme + brand color changes apply app-wide via AppThemeProvider
 */

import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Switch as RNSwitch, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons }           from '@expo/vector-icons';
import { Header }             from '@/components/ui/Header';
import { Card }               from '@/components/ui/Card';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { useAuthStore }       from '@/store/authStore';
import { useSettingsStore, BRAND_COLORS } from '@/store/settingsStore';
import { useAppTheme }        from '@/theme/themeContext';
import { textStyles }         from '@/theme/typography';
import { spacing }            from '@/theme/spacing';
import { componentRadius }    from '@/theme/radius';
import { STORE_INFO }         from '@/constants';

// ── Types ─────────────────────────────────────────────────────
type Tab = 'account' | 'store' | 'notifications' | 'appearance' | 'tax' | 'security';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'account',       label: 'الحساب',      icon: 'person-outline'         },
  { id: 'store',         label: 'المتجر',       icon: 'storefront-outline'     },
  { id: 'notifications', label: 'الإشعارات',   icon: 'notifications-outline'  },
  { id: 'appearance',    label: 'المظهر',       icon: 'color-palette-outline'  },
  { id: 'tax',           label: 'الضرائب',     icon: 'receipt-outline'        },
  { id: 'security',      label: 'الأمان',       icon: 'shield-outline'         },
];

// ── Field ─────────────────────────────────────────────────────
function Field({ label, value, onChangeText, readOnly, ...props }: {
  label: string; value?: string; onChangeText?: (v: string) => void; readOnly?: boolean; [k: string]: any;
}) {
  const c = useAppTheme();
  return (
    <View style={{ gap: 6, marginBottom: spacing[3] }}>
      <Text style={[textStyles.labelMedium, { color: c.textSecondary, textAlign: 'right' }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={!readOnly}
        style={{
          height: 44, borderWidth: 1.5,
          borderColor: readOnly ? c.borderLight : c.border,
          borderRadius: componentRadius.input,
          backgroundColor: readOnly ? c.surfaceMuted : c.surfaceSubtle,
          paddingHorizontal: spacing[3], color: readOnly ? c.textTertiary : c.textPrimary,
          textAlign: 'right', fontSize: 14,
        }}
        placeholderTextColor={c.textTertiary}
        {...props}
      />
    </View>
  );
}

// ── NotifRow ──────────────────────────────────────────────────
function NotifRow({ label, desc, value, onChange }: {
  label: string; desc: string; value: boolean; onChange: (v: boolean) => void;
}) {
  const c = useAppTheme();
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingVertical: spacing[3], borderBottomWidth: 1, borderBottomColor: c.borderLight,
    }}>
      <RNSwitch
        value={value} onValueChange={onChange}
        trackColor={{ false: c.border, true: c.primaryLight }}
        thumbColor={value ? c.primary : c.surfaceMuted}
      />
      <View style={{ alignItems: 'flex-end', flex: 1, paddingRight: spacing[2] }}>
        <Text style={[textStyles.labelMedium, { color: c.textPrimary }]}>{label}</Text>
        <Text style={[textStyles.caption, { color: c.textTertiary, marginTop: 2 }]}>{desc}</Text>
      </View>
    </View>
  );
}

// ── SaveBtn ───────────────────────────────────────────────────
function SaveBtn({ label, onPress }: { label: string; onPress?: () => void }) {
  const c = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        backgroundColor: c.primary,
        borderRadius: componentRadius.button,
        paddingVertical: spacing[3],
        alignItems: 'center',
        marginTop: spacing[2],
      }}
    >
      <Text style={[textStyles.labelLarge, { color: c.primaryContrast }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Main Screen ───────────────────────────────────────────────
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const c = useAppTheme();

  const {
    theme, brandColor, setTheme, setBrandColor,
    taxRate, setTaxRate, receiptFooter, setReceiptFooter,
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [notifs, setNotifs] = useState({
    lowStock: true, newSale: true, newCustomer: false, dailyReport: true,
  });
  const [taxInput,    setTaxInput]    = useState((taxRate * 100).toFixed(0));
  const [footerInput, setFooterInput] = useState(receiptFooter);

  // Account fields state
  const [accountName,  setAccountName]  = useState(user?.name  ?? '');
  const [accountPhone, setAccountPhone] = useState(user?.phone ?? '');
  const [accountPass,  setAccountPass]  = useState('');
  const [savingAccount, setSavingAccount] = useState(false);

  const handleSaveAccount = async () => {
    setSavingAccount(true);
    try {
      const { authService } = await import('@/services/auth.service');
      // Update profile name/phone
      const { useAuthStore: store } = await import('@/store/authStore');
      store.getState().updateProfile({ name: accountName, phone: accountPhone });

      // Change password if filled
      if (accountPass && accountPass.length >= 6) {
        Alert.alert(
          'تغيير كلمة المرور',
          'لتغيير كلمة المرور يجب إدخال كلمة المرور الحالية أولاً. استخدم صفحة الملف الشخصي.',
        );
      }

      Alert.alert('✅', 'تم حفظ بيانات الحساب');
      setAccountPass('');
    } catch (e: any) {
      Alert.alert('خطأ', e.message ?? 'فشل في الحفظ');
    } finally {
      setSavingAccount(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header title="إعدادات النظام" showBack />

      <View style={{ flex: 1, flexDirection: 'row' }}>

        {/* ── Tab sidebar ───────────────────────────────── */}
        <View style={{
          width: 52, backgroundColor: c.surface,
          borderLeftWidth: 1, borderLeftColor: c.borderLight,
          paddingTop: spacing[2], alignItems: 'center', gap: spacing[1],
        }}>
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={{
                  width: 44, height: 44,
                  borderRadius: componentRadius.md,
                  alignItems: 'center', justifyContent: 'center',
                  backgroundColor: active ? c.primaryLight : 'transparent',
                }}
              >
                <Ionicons name={tab.icon as any} size={22} color={active ? c.primary : c.textTertiary} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Content ───────────────────────────────────── */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: insets.bottom + spacing[6], gap: spacing[4] }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[textStyles.h4, { color: c.textPrimary, textAlign: 'right' }]}>
            {TABS.find(t => t.id === activeTab)?.label}
          </Text>

          {/* Account */}
          {activeTab === 'account' && (
            <Card>
              <Field label="الاسم الكامل"       value={accountName}  onChangeText={setAccountName} />
              <Field label="البريد الإلكتروني" value={user?.email ?? ''} readOnly />
              <Field label="رقم الهاتف"         value={accountPhone} onChangeText={setAccountPhone} keyboardType="phone-pad" />
              <Field label="كلمة المرور الجديدة" value={accountPass}  onChangeText={setAccountPass} secureTextEntry placeholder="اتركه فارغاً إن لم تريد التغيير" />
              <SaveBtn label={savingAccount ? 'جاري الحفظ...' : 'حفظ بيانات الحساب'} onPress={handleSaveAccount} />
            </Card>
          )}

          {/* Store */}
          {activeTab === 'store' && (
            <Card>
              <Text style={[textStyles.caption, { color: c.textTertiary, textAlign: 'right', marginBottom: spacing[3] }]}>
                ℹ️ بيانات المتجر تُحدَّث من إعدادات النظام
              </Text>
              {[
                { label: 'اسم المتجر',        value: STORE_INFO.nameAr    },
                { label: 'الرقم الضريبي',     value: STORE_INFO.taxNumber },
                { label: 'العنوان',            value: STORE_INFO.address   },
                { label: 'رقم الهاتف',         value: STORE_INFO.phone     },
                { label: 'البريد الإلكتروني',  value: STORE_INFO.email     },
              ].map((f) => <Field key={f.label} label={f.label} value={f.value} readOnly />)}
            </Card>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <NotificationSettings />
          )}

          {/* Appearance */}
          {activeTab === 'appearance' && (
            <Card style={{ gap: spacing[5] }}>

              {/* Theme mode */}
              <View style={{ gap: spacing[3] }}>
                <Text style={[textStyles.labelLarge, { color: c.textPrimary, textAlign: 'right' }]}>السمة</Text>
                <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                  {([
                    { id: 'light' as const, label: 'فاتح', desc: 'السمة الفاتحة (افتراضي)', icon: '☀️' },
                    { id: 'dark'  as const, label: 'داكن', desc: 'سمة داكنة للعمل الليلي', icon: '🌙' },
                  ]).map((t) => {
                    const active = theme === t.id;
                    return (
                      <TouchableOpacity
                        key={t.id}
                        onPress={() => setTheme(t.id)}
                        activeOpacity={0.8}
                        style={{
                          flex: 1, flexDirection: 'row', alignItems: 'center',
                          gap: spacing[2], padding: spacing[3],
                          borderRadius: componentRadius.cardSm,
                          borderWidth: 2,
                          borderColor: active ? c.primary : c.border,
                          backgroundColor: active ? c.primaryLighter : c.surfaceSubtle,
                        }}
                      >
                        <Text style={{ fontSize: 24 }}>{t.icon}</Text>
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                          <Text style={[textStyles.labelMedium, { color: active ? c.primary : c.textPrimary }]}>{t.label}</Text>
                          <Text style={[textStyles.caption, { color: c.textTertiary }]}>{t.desc}</Text>
                        </View>
                        {active && (
                          <View style={{
                            width: 20, height: 20, borderRadius: 10,
                            backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center',
                          }}>
                            <Ionicons name="checkmark" size={13} color={c.primaryContrast} />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Brand color */}
              <View style={{ gap: spacing[3] }}>
                <Text style={[textStyles.labelLarge, { color: c.textPrimary, textAlign: 'right' }]}>
                  لون العلامة التجارية
                </Text>
                <View style={{ flexDirection: 'row', gap: spacing[3], justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  {BRAND_COLORS.map((bc) => {
                    const active = brandColor === bc.value;
                    return (
                      <TouchableOpacity
                        key={bc.value}
                        onPress={() => setBrandColor(bc.value)}
                        activeOpacity={0.8}
                        style={{
                          width: 40, height: 40, borderRadius: 20,
                          backgroundColor: bc.value,
                          alignItems: 'center', justifyContent: 'center',
                          borderWidth: active ? 3 : 2.5,
                          borderColor: active ? '#1F2937' : 'transparent',
                          transform: [{ scale: active ? 1.18 : 1 }],
                        }}
                      >
                        {active && <Ionicons name="checkmark" size={18} color="#fff" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <Text style={[textStyles.caption, { color: c.textTertiary, textAlign: 'right' }]}>
                  اللون النشط: {BRAND_COLORS.find(bc => bc.value === brandColor)?.label ?? brandColor}
                </Text>
              </View>
            </Card>
          )}

          {/* Tax */}
          {activeTab === 'tax' && (
            <Card>
              <Field label="نسبة ضريبة القيمة المضافة (%)" value={taxInput} onChangeText={setTaxInput} keyboardType="numeric" />
              <Field label="بادئة رقم الفاتورة"              value="INV-" />
              <Field label="رقم الفاتورة التالية"            value="99043" keyboardType="numeric" />
              <View style={{ gap: 6, marginBottom: spacing[3] }}>
                <Text style={[textStyles.labelMedium, { color: c.textSecondary, textAlign: 'right' }]}>ملاحظة الفاتورة الافتراضية</Text>
                <TextInput
                  value={footerInput}
                  onChangeText={setFooterInput}
                  multiline numberOfLines={3}
                  style={{
                    height: 80, borderWidth: 1.5, borderColor: c.border,
                    borderRadius: componentRadius.input, backgroundColor: c.surfaceSubtle,
                    paddingHorizontal: spacing[3], paddingTop: spacing[2],
                    color: c.textPrimary, textAlign: 'right', textAlignVertical: 'top', fontSize: 14,
                  }}
                />
              </View>
              <SaveBtn label="حفظ إعدادات الضرائب" onPress={() => {
                const v = Number(taxInput);
                if (!isNaN(v) && v >= 0 && v <= 100) setTaxRate(v / 100);
                setReceiptFooter(footerInput);
              }} />
            </Card>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <Card>
              <Text style={[textStyles.h4, { color: c.textPrimary, textAlign: 'right', marginBottom: spacing[3] }]}>سجل النشاطات</Text>
              <Text style={[textStyles.caption, { color: c.textTertiary, textAlign: 'right' }]}>
                سيتم عرض سجل النشاطات الحقيقي قريباً
              </Text>
            </Card>
          )}

        </ScrollView>
      </View>
    </View>
  );
}
