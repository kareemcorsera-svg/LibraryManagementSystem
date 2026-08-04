/**
 * Supplier Form Screen — Add / Edit supplier
 */

import React from 'react';
import {
  View, ScrollView, Alert,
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
import { Button }               from '@/components/ui/Button';
import { Card }                 from '@/components/ui/Card';
import { Switch }               from '@/components/ui/Switch';
import { SectionTitle }         from '@/components/ui/SectionTitle';
import { spacing }              from '@/theme/spacing';
import { useSlideUp }           from '@/utils/animations';
import { suppliersApiService }  from '@/services/suppliers.service';
import { useAppTheme }          from '@/theme/themeContext';

// ── Validation schema ─────────────────────────────────────────
const schema = z.object({
  name:          z.string().min(2, 'اسم المورد مطلوب').max(200, 'الاسم طويل جداً'),
  contactPerson: z.string().min(2, 'اسم الشخص مطلوب').max(150, 'الاسم طويل جداً'),
  phone:         z.string().min(7, 'رقم الهاتف غير صحيح').max(20, 'رقم الهاتف طويل جداً'),
  email:         z.string().email('البريد الإلكتروني غير صحيح').or(z.literal('')).optional(),
  address:       z.string().max(300, 'العنوان طويل جداً').optional(),
  taxId:         z.string().optional(),
  isActive:      z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function SupplierFormScreen() {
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
      name:          '',
      contactPerson: '',
      phone:         '',
      email:         '',
      address:       '',
      taxId:         '',
      isActive:      true,
    },
  });

  // Load supplier data when editing
  React.useEffect(() => {
    if (isEdit && id) {
      suppliersApiService.getById(id)
        .then((supplier) => {
          reset({
            name:          supplier.name,
            contactPerson: supplier.contactPerson || '',
            phone:         supplier.phone || '',
            email:         supplier.email || '',
            address:       supplier.address || '',
            taxId:         '',  // taxId not returned from backend
            isActive:      supplier.status === 'active',
          });
        })
        .catch((error) => {
          Alert.alert('خطأ', 'فشل في تحميل بيانات المورد');
          console.error('Failed to load supplier:', error);
          router.back();
        });
    }
  }, [isEdit, id, reset, router]);

  const onSubmit = async (data: FormData) => {
    try {
      const supplierData = {
        name:          data.name,
        contactPerson: data.contactPerson,
        phone:         data.phone,
        email:         data.email || null,
        address:       data.address || null,
        taxId:         data.taxId || null,
        status:        data.isActive ? 'active' : 'inactive',
        tags:          [],
      };

      if (isEdit && id) {
        await suppliersApiService.update(id, supplierData);
        Alert.alert('نجح', 'تم تحديث بيانات المورد بنجاح', [
          { text: 'حسناً', onPress: () => router.push('/suppliers') }
        ]);
      } else {
        await suppliersApiService.create(supplierData);
        Alert.alert('نجح', 'تم إضافة المورد بنجاح', [
          { text: 'حسناً', onPress: () => router.push('/suppliers') }
        ]);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'حدث خطأ أثناء حفظ البيانات';
      Alert.alert('خطأ', errorMsg);
      console.error('Supplier save error:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header
          title={isEdit ? 'تعديل المورد' : 'مورد جديد'}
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
              <SectionTitle title="معلومات المورد" />

              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="اسم المورد / الشركة"
                    value={value}
                    onChangeText={onChange}
                    placeholder="مثال: شركة القرطاسية الحديثة"
                    error={errors.name?.message}
                    required
                    rightIcon={<Ionicons name="business-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="contactPerson"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="اسم الشخص المسؤول"
                    value={value}
                    onChangeText={onChange}
                    placeholder="مثال: أحمد محمد"
                    error={errors.contactPerson?.message}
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
                name="taxId"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="الرقم الضريبي"
                    value={value}
                    onChangeText={onChange}
                    placeholder="123456789"
                    keyboardType="numeric"
                    rightIcon={<Ionicons name="document-text-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="isActive"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    label="المورد نشط"
                    subtitle="تفعيل/تعطيل المورد"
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
                onPress={() => router.push('/suppliers')}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                label={isEdit ? 'حفظ التعديلات' : 'إضافة المورد'}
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
