/**
 * Product Form Screen — Add / Edit product
 */

import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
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
import { ImagePicker }          from '@/components/ui/ImagePicker';
import { textStyles }           from '@/theme/typography';
import { spacing }              from '@/theme/spacing';
import { componentRadius }      from '@/theme/radius';
import { useSlideUp }           from '@/utils/animations';
import { productsApiService }   from '@/services/products.service';
import type { SelectOption }    from '@/types';
import { useAppTheme } from '@/theme/themeContext';
import { Alert } from 'react-native';

// ── Validation schema ─────────────────────────────────────────
const schema = z.object({
  name:        z.string().min(2, 'اسم المنتج مطلوب').max(200, 'الاسم طويل جداً'),
  sku:         z.string().min(2, 'رمز المنتج مطلوب').max(50, 'الرمز طويل جداً'),
  barcode:     z.string().max(50, 'الباركود طويل جداً').optional(),
  categoryId:  z.string().min(1, 'الفئة مطلوبة'),
  price:       z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'السعر يجب أن يكون أكبر من 0'),
  costPrice:   z.string().refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'سعر التكلفة غير صحيح'),
  stock:       z.string().refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'الكمية غير صحيحة'),
  minStock:    z.string().refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'الحد الأدنى غير صحيح'),
  unit:        z.string().min(1, 'الوحدة مطلوبة'),
  description: z.string().max(1000, 'الوصف طويل جداً').optional(),
  imageUri:    z.string().nullable().optional(),
  isActive:    z.boolean(),
});

type FormData = z.infer<typeof schema>;

const UNIT_OPTIONS: SelectOption[] = [
  { value: 'قطعة',   label: 'قطعة'   },
  { value: 'طقم',    label: 'طقم'    },
  { value: 'نسخة',   label: 'نسخة'   },
  { value: 'علبة',   label: 'علبة'   },
  { value: 'زجاجة',  label: 'زجاجة'  },
  { value: 'ورقة',   label: 'ورقة'   },
  { value: 'كراسة',  label: 'كراسة'  },
  { value: 'مجموعة', label: 'مجموعة' },
  { value: 'كرتون',  label: 'كرتون'  },
];

export default function ProductFormScreen() {
  const colors = useAppTheme();
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const { id }  = useLocalSearchParams<{ id?: string }>();

  const isEdit = !!id;

  const formAnim   = useSlideUp(0);
  const priceAnim  = useSlideUp(100);
  const stockAnim  = useSlideUp(180);

  const [categories, setCategories] = React.useState<SelectOption[]>([]);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name:        '',
      sku:         '',
      barcode:     '',
      categoryId:  '',
      price:       '',
      costPrice:   '',
      stock:       '0',
      minStock:    '10',
      unit:        'قطعة',
      description: '',
      imageUri:    null,
      isActive:    true,
    },
  });

  // Load categories from API
  React.useEffect(() => {
    productsApiService.getCategories()
      .then((cats) => {
        const categoryOptions = cats.map((c) => ({
          value: c.id,
          label: c.name, // nameEn from API
        }));
        setCategories(categoryOptions);
      })
      .catch((error) => {
        console.error('Failed to load categories:', error);
        Alert.alert('خطأ', 'فشل في تحميل الفئات');
      });
  }, []);

  // Load product data when editing
  React.useEffect(() => {
    if (isEdit && id) {
      productsApiService.getById(id)
        .then((product) => {
          reset({
            name:        product.name,
            sku:         product.sku,
            barcode:     product.barcode || '',
            categoryId:  product.categoryId,
            price:       product.price.toString(),
            costPrice:   product.costPrice.toString(),
            stock:       product.stock.toString(),
            minStock:    product.minStock.toString(),
            unit:        product.unit,
            description: product.description || '',
            imageUri:    product.image || null,
            isActive:    product.isActive,
          });
        })
        .catch((error) => {
          Alert.alert('خطأ', 'فشل في تحميل بيانات المنتج');
          console.error('Failed to load product:', error);
          router.back();
        });
    }
  }, [isEdit, id, reset, router]);

  const priceVal    = Number(watch('price') || 0);
  const costVal     = Number(watch('costPrice') || 0);
  const profitVal   = priceVal - costVal;
  const marginPct   = priceVal > 0 ? ((profitVal / priceVal) * 100).toFixed(1) : '0';

  const onSubmit = async (data: FormData) => {
    try {
      const productData = {
        name:        data.name,
        sku:         data.sku,
        barcode:     data.barcode || null,
        categoryId:  parseInt(data.categoryId),
        description: data.description || null,
        price:       parseFloat(data.price),
        costPrice:   parseFloat(data.costPrice),
        stock:       parseInt(data.stock),
        minStock:    parseInt(data.minStock),
        unit:        data.unit,
        isActive:    data.isActive,
        imageUrl:    data.imageUri || null,
      };

      if (isEdit && id) {
        await productsApiService.update(id, productData);
        Alert.alert('نجح', 'تم تحديث المنتج بنجاح', [{ text: 'حسناً', onPress: () => router.push('/products') }]);
      } else {
        await productsApiService.create(productData);
        Alert.alert('نجح', 'تم إضافة المنتج بنجاح', [{ text: 'حسناً', onPress: () => router.push('/products') }]);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'حدث خطأ أثناء حفظ المنتج';
      Alert.alert('خطأ', errorMsg);
      console.error('Product save error:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header
          title={isEdit ? 'تعديل المنتج' : 'منتج جديد'}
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
          {/* ── Product Image ──────────────────────────── */}
          <Animated.View style={formAnim}>
            <Card style={{ gap: spacing[4] }}>
              <SectionTitle title="صورة المنتج" />
              
              <Controller
                control={control}
                name="imageUri"
                render={({ field: { onChange, value } }) => (
                  <ImagePicker
                    label="صورة المنتج"
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </Card>
          </Animated.View>

          {/* ── Basic Info ─────────────────────────────── */}
          <Animated.View style={formAnim}>
            <Card style={{ gap: spacing[4] }}>
              <SectionTitle title="المعلومات الأساسية" />

              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="اسم المنتج"
                    value={value}
                    onChangeText={onChange}
                    placeholder="مثال: طقم أقلام رسم احترافي"
                    error={errors.name?.message}
                    required
                    rightIcon={<Ionicons name="cube-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />

              <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="sku"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        label="رمز SKU"
                        value={value}
                        onChangeText={onChange}
                        placeholder="PEN-001"
                        error={errors.sku?.message}
                        required
                        autoCapitalize="characters"
                      />
                    )}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="barcode"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        label="الباركود"
                        value={value}
                        onChangeText={onChange}
                        placeholder="6281234567890"
                        keyboardType="numeric"
                        rightIcon={<Ionicons name="barcode-outline" size={18} color={colors.textTertiary} />}
                      />
                    )}
                  />
                </View>
              </View>

              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => (
                  <Select
                    label="الفئة"
                    value={value}
                    options={categories}
                    onChange={onChange}
                    error={errors.categoryId?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="unit"
                render={({ field: { onChange, value } }) => (
                  <Select
                    label="وحدة القياس"
                    value={value}
                    options={UNIT_OPTIONS}
                    onChange={onChange}
                    error={errors.unit?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="الوصف"
                    value={value}
                    onChangeText={onChange}
                    placeholder="وصف مختصر للمنتج..."
                    multiline
                    numberOfLines={3}
                    style={{ height: 80, textAlignVertical: 'top' }}
                  />
                )}
              />
            </Card>
          </Animated.View>

          {/* ── Pricing ────────────────────────────────── */}
          <Animated.View style={priceAnim}>
            <Card style={{ gap: spacing[4] }}>
              <SectionTitle title="الأسعار" />

              <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="price"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        label="سعر البيع"
                        value={value}
                        onChangeText={onChange}
                        placeholder="0"
                        keyboardType="numeric"
                        error={errors.price?.message}
                        required
                        rightIcon={<Text style={[textStyles.caption, { color: colors.textTertiary }]}>ل.س</Text>}
                      />
                    )}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="costPrice"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        label="سعر التكلفة"
                        value={value}
                        onChangeText={onChange}
                        placeholder="0"
                        keyboardType="numeric"
                        error={errors.costPrice?.message}
                        rightIcon={<Text style={[textStyles.caption, { color: colors.textTertiary }]}>ل.س</Text>}
                      />
                    )}
                  />
                </View>
              </View>

              {/* Profit indicator */}
              {priceVal > 0 && (
                <View style={{
                  flexDirection:   'row',
                  justifyContent:  'space-between',
                  backgroundColor: profitVal > 0 ? colors.successLight : colors.errorLight,
                  borderRadius:    componentRadius.buttonSm,
                  padding:         spacing[3],
                }}>
                  <Text style={[textStyles.labelLarge, {
                    color: profitVal > 0 ? colors.success : colors.error,
                  }]}>
                    {profitVal.toLocaleString('ar')} ل.س ({marginPct}%)
                  </Text>
                  <Text style={[textStyles.bodySmall, {
                    color: profitVal > 0 ? colors.successDark : colors.errorDark,
                  }]}>
                    هامش الربح
                  </Text>
                </View>
              )}
            </Card>
          </Animated.View>

          {/* ── Stock ──────────────────────────────────── */}
          <Animated.View style={stockAnim}>
            <Card style={{ gap: spacing[4] }}>
              <SectionTitle title="المخزون" />

              {/* Warning in edit mode — stock changes via inventory screen */}
              {isEdit && (
                <View style={{
                  flexDirection:    'row',
                  alignItems:       'center',
                  gap:              spacing[2],
                  backgroundColor:  colors.warningLight,
                  borderRadius:     componentRadius.buttonSm,
                  padding:          spacing[3],
                }}>
                  <Ionicons name="information-circle-outline" size={18} color={colors.warning} />
                  <Text style={[textStyles.caption, { color: colors.warningDark, flex: 1 }]}>
                    لتعديل المخزون استخدم صفحة إدارة المخزون
                  </Text>
                </View>
              )}

              <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="stock"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        label="الكمية الحالية"
                        value={value}
                        onChangeText={onChange}
                        placeholder="0"
                        keyboardType="numeric"
                        error={errors.stock?.message}
                        required
                        editable={!isEdit}
                      />
                    )}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="minStock"
                    render={({ field: { onChange, value } }) => (
                      <Input
                        label="الحد الأدنى"
                        value={value}
                        onChangeText={onChange}
                        placeholder="10"
                        keyboardType="numeric"
                        error={errors.minStock?.message}
                        required
                      />
                    )}
                  />
                </View>
              </View>

              <Controller
                control={control}
                name="isActive"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    label="المنتج نشط"
                    subtitle="ظهور المنتج في قائمة البيع"
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </Card>
          </Animated.View>

          {/* ── Actions ────────────────────────────────── */}
          <Animated.View style={stockAnim}>
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Button
                label="إلغاء"
                onPress={() => router.push('/products')}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                label={isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}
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
