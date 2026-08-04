/**
 * Customer Form Screen — Add / Edit customer
 */

import React from 'react';
import {
  View, Text, ScrollView, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useForm, Controller }  from 'react-hook-form';
import { zodResolver }          from '@hookform/resolvers/zod';
import { z }                    from 'zod';
import { Ionicons }             from '@expo/vector-icons';
import { useSafeAreaInsets }    from 'react-native-safe-area-context';
import Animated                 from 'react-native-reanimated';
import { Header }               from '@/components/ui/Header';
import { Input }                from '@/components/ui/Input';
import { Select }               from '@/components/ui/Select';
import { Button }               from '@/components/ui/Button';
import { Card }                 from '@/components/ui/Card';
import { Switch }               from '@/components/ui/Switch';
import { SectionTitle }         from '@/components/ui/SectionTitle';
import { textStyles }           from '@/theme/typography';
import { spacing }              from '@/theme/spacing';
import { useSlideUp }           from '@/utils/animations';
import { customersApiService }  from '@/services/customers.service';
import { useAppTheme }          from '@/theme/themeContext';
import type { SelectOption }    from '@/types';

// ── Validation schema ─────────────────────────────────────────
const schema = z.object({
  fullName:       z.string().min(2, 'اسم العميل مطلوب').max(150, 'الاسم طويل جداً'),
  phone:          z.string().min(7, 'رقم الهاتف غير صحيح').max(20, 'رقم الهاتف طويل جداً'),
  email:          z.string().email('البريد الإلكتروني غير صحيح').or(z.literal('')).optional(),
  address:        z.string().max(300, 'العنوان طويل جداً').optional(),
  membershipType: z.string().min(1, 'نوع العضوية مطلوب'),
  isActive:       z.boolean(),
});

type FormData = z.infer<typeof schema>;

const MEMBERSHIP_OPTIONS: SelectOption[] = [
  { value: 'new',      label: 'جديد' },
  { value: 'silver',   label: 'فضي' },
  { value: 'gold',     label: 'ذهبي' },
  { value: 'platinum', label: 'بلاتيني' },
];

export default function CustomerFormScreen() {
  const colors = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const { id }  = useLocalSearchParams<{ id?: string }>();

  const isEdit = !!id;
  const formAnim = useSlideUp(0);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName:       '',
      phone:          '',
      email:          '',
      address:        '',
      membershipType: 'new',
      isActive:       true,
    },
  });

  // Load customer data when editing
  React.useEffect(() => {
    if (isEdit && id) {
      customersApiService.getById(id)
        .then((customer) => {
          reset({
            fullName:       customer.name,
            phone:          customer.phone || '',
            email:          customer.email || '',
            address:        customer.address || '',
            membershipType: customer.membershipType,
            isActive:       customer.isActive,
          });
        })
        .catch((error) => {
          Alert.alert('خطأ', 'فشل في تحميل بيانات العميل');
          console.error('Failed to load customer:', error);
          router.back();
        });
    }
  }, [isEdit, id, reset, router]);

  const onSubmit = async (data: FormData) => {
    try {
      const customerData = {
        fullName:       data.fullName,
        phone:          data.phone,
        email:          data.email || null,
        address:        data.address || null,
        membershipType: data.membershipType,
        isActive:       data.isActive,
      };

      if (isEdit && id) {
        await customersApiService.update(id, customerData);
        Alert.alert('نجح', 'تم تحديث بيانات العميل بنجاح', [
          { text: 'حسناً', onPress: () => router.push('/customers') }
        ]);
      } else {
        await customersApiService.create(customerData);
        Alert.alert('نجح', 'تم إضافة العميل بنجاح', [
          { text: 'حسناً', onPress: () => router.push('/customers') }
        ]);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'حدث خطأ أثناء حفظ البيانات';
      Alert.alert('خطأ', errorMsg);
      console.error('Customer save error:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header
          title={isEdit ? 'تعديل العميل' : 'عميل جديد'}
          showBack
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            padding:      spacing[4],
            gap:          spacing[4],
            paddingBottom: insets.bottom + spacing[6],
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Basic Info ─────────────────────────────── */}
          <Animated.View style={formAnim}>
            <Card style={{ gap: spacing[4] }}>
              <SectionTitle title="المعلومات الأساسية" />

              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="الاسم الكامل"
                    value={value}
                    onChangeText={onChange}
                    placeholder="مثال: أحمد محمد"
                    error={errors.fullName?.message}
                    required
                    rightIcon={<Ionicons name="person-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="رقم الهاتف"
                    value={value}
                    onChangeText={onChange}
                    placeholder="0912345678"
                    keyboardType="phone-pad"
                    error={errors.phone?.message}
                    required
                    rightIcon={<Ionicons name="call-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="البريد الإلكتروني"
                    value={value}
                    onChangeText={onChange}
                    placeholder="example@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    error={errors.email?.message}
                    rightIcon={<Ionicons name="mail-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="address"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="العنوان"
                    value={value}
                    onChangeText={onChange}
                    placeholder="العنوان الكامل..."
                    multiline
                    numberOfLines={2}
                    style={{ height: 60, textAlignVertical: 'top' }}
                    rightIcon={<Ionicons name="location-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="membershipType"
                render={({ field: { onChange, value } }) => (
                  <Select
                    label="نوع العضوية"
                    value={value}
                    options={MEMBERSHIP_OPTIONS}
                    onChange={onChange}
                    error={errors.membershipType?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="isActive"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    label="الحساب نشط"
                    subtitle="تفعيل/تعطيل حساب العميل"
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </Card>
          </Animated.View>

          {/* ── Actions ────────────────────────────────── */}
          <Animated.View style={formAnim}>
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Button
                label="إلغاء"
                onPress={() => router.push('/customers')}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                label={isEdit ? 'حفظ التعديلات' : 'إضافة العميل'}
                onPress={handleSubmit(onSubmit)}
                variant="primary"
                loading={isSubmitting}
                style={{ flex: 2 }}
                icon={<Ionicons name={isEdit ? 'save-outline' : 'add-circle-outline'} size={18} color={colors.primaryContrast} />}
              />
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
