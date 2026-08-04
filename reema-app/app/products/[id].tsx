import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets }    from 'react-native-safe-area-context';
import { Ionicons }             from '@expo/vector-icons';
import { Header }     from '@/components/ui/Header';
import { Card }       from '@/components/ui/Card';
import { Badge }      from '@/components/ui/Badge';
import { Button }     from '@/components/ui/Button';
import { ProductImageGallery } from '@/components/product/ProductImageGallery';
import { AddImageModal } from '@/components/product/AddImageModal';
import { textStyles } from '@/theme/typography';
import { spacing }    from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { formatCurrency, getStockStatus, getStockStatusConfig } from '@/utils';
import { productsApiService } from '@/services/products.service';
import { useCartStore }   from '@/store/cartStore';
import { useAppTheme }    from '@/theme/themeContext';
import { useAuthStore }   from '@/store/authStore';
import { productImagesService } from '@/services/product-images.service';
import type { ProductImage, Product } from '@/types';

export default function ProductDetailScreen() {
  const colors = useAppTheme();
  const { id }    = useLocalSearchParams<{ id: string }>();
  const insets    = useSafeAreaInsets();
  const router    = useRouter();
  const { addItem } = useCartStore();
  const { user }  = useAuthStore();
  const isAdmin   = user?.role === 'admin' || user?.role === 'Administrator';
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);

  // Load product from API
  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoadingProduct(true);
        const data = await productsApiService.getById(id);
        setProduct(data);
      } catch (error) {
        console.error('Failed to load product:', error);
        Alert.alert('خطأ', 'فشل في تحميل بيانات المنتج');
      } finally {
        setLoadingProduct(false);
      }
    };
    
    if (id) loadProduct();
  }, [id]);

  const stockStatus = product ? getStockStatus(product.stock, product.minStock) : 'out_of_stock';
  const stockCfg  = getStockStatusConfig(colors)[stockStatus];

  const [images, setImages] = useState<ProductImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingImage, setEditingImage] = useState<ProductImage | null>(null);

  // Load product images
  useEffect(() => {
    loadImages();
  }, [id]);

  const loadImages = async () => {
    try {
      setLoading(true);
      const data = await productImagesService.getAll(id);
      setImages(data);
    } catch (error) {
      console.error('Failed to load images:', error);
      // Use fallback from product.image if available
      if (product.image) {
        setImages([{
          imageId: '0',
          productId: id,
          imageUrl: product.image,
          imageType: 'main',
          displayOrder: 0,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = async (data: any) => {
    try {
      await productImagesService.add(id, data);
      await loadImages();
      Alert.alert('نجح', 'تم إضافة الصورة بنجاح');
    } catch (error: any) {
      throw new Error(error.message || 'فشل إضافة الصورة');
    }
  };

  const handleEditImage = async (data: any) => {
    if (!editingImage) return;
    
    try {
      await productImagesService.update(id, editingImage.imageId, data);
      await loadImages();
      setEditingImage(null);
      Alert.alert('نجح', 'تم تحديث الصورة بنجاح');
    } catch (error: any) {
      throw new Error(error.message || 'فشل تحديث الصورة');
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    try {
      await productImagesService.delete(id, imageId);
      await loadImages();
      Alert.alert('نجح', 'تم حذف الصورة');
    } catch (error) {
      Alert.alert('خطأ', 'فشل حذف الصورة');
    }
  };

  const handleSetMainImage = async (imageId: string) => {
    try {
      await productImagesService.setMain(id, imageId);
      await loadImages();
      Alert.alert('نجح', 'تم تعيين الصورة الرئيسية');
    } catch (error) {
      Alert.alert('خطأ', 'فشل تعيين الصورة الرئيسية');
    }
  };

  const mainImage = images.find(img => img.imageType === 'main')?.imageUrl || product?.image;

  const handleDelete = () => {
    Alert.alert(
      'حذف المنتج',
      `هل تريد حذف "${product?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف', style: 'destructive',
          onPress: async () => {
            try {
              await productsApiService.delete(id);
              Alert.alert('تم', 'تم حذف المنتج بنجاح');
              router.back();
            } catch (e: any) {
              Alert.alert('خطأ', e?.response?.data?.message || 'فشل في حذف المنتج');
            }
          },
        },
      ]
    );
  };

  // Show loading state
  if (loadingProduct || !product) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Header title="تفاصيل المنتج" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[textStyles.bodyLarge, { color: colors.textSecondary }]}>
            {loadingProduct ? 'جاري التحميل...' : 'المنتج غير موجود'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        title="تفاصيل المنتج"
        showBack
        actions={[
          ...(isAdmin ? [{ icon: 'trash-outline', onPress: handleDelete, color: colors.error }] : []),
          { icon: 'create-outline', onPress: () => router.push(`/products/form?id=${id}` as any), color: colors.primary },
        ]}
      />
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + spacing[10],
        }}
      >
        {/* Main Image */}
        <View style={{ aspectRatio: 1.5, backgroundColor: colors.surfaceMuted }}>
          {mainImage ? (
            <Image source={{ uri: mainImage }} style={{ flex: 1 }} resizeMode="cover" />
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="cube-outline" size={64} color={colors.textTertiary} />
            </View>
          )}
        </View>

        <View style={{ padding: spacing[4], gap: spacing[4] }}>
          {/* Title */}
          <View style={{ gap: spacing[2] }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge
                label={stockCfg.label}
                style={{ backgroundColor: stockCfg.bgColor }}
              />
              <Text style={[textStyles.h3, { color: colors.textPrimary, flex: 1, textAlign: 'right', marginLeft: spacing[2] }]}>
                {product.name}
              </Text>
            </View>
            <Text style={[textStyles.caption, { color: colors.textTertiary, textAlign: 'right' }]}>
              {product.sku} · {product.categoryName}
            </Text>
          </View>

          {/* Image Gallery */}
          {images.length > 0 && (
            <Card style={{ gap: spacing[2] }}>
              <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right' }]}>
                معرض الصور
              </Text>
              <ProductImageGallery
                images={images}
                onAddImage={() => setAddModalVisible(true)}
                onDeleteImage={handleDeleteImage}
                onSetMainImage={handleSetMainImage}
                onEditImage={setEditingImage}
                editable
                maxImages={10}
              />
            </Card>
          )}

          {/* Price */}
          <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            {[
              { label: 'سعر البيع',   value: formatCurrency(product.price),     color: colors.primary },
              { label: 'سعر التكلفة', value: formatCurrency(product.costPrice),  color: colors.textSecondary },
              { label: 'الربح',       value: formatCurrency(product.price - product.costPrice), color: colors.success },
            ].map(({ label, value, color }) => (
              <View key={label} style={{ alignItems: 'center', gap: 4 }}>
                <Text style={[textStyles.labelLarge, { color }]}>{value}</Text>
                <Text style={[textStyles.caption, { color: colors.textTertiary }]}>{label}</Text>
              </View>
            ))}
          </Card>

          {/* Stock */}
          <Card style={{ gap: spacing[2] }}>
            <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right' }]}>المخزون</Text>
            {[
              { label: 'الكمية المتاحة', value: `${product.stock} ${product.unit}` },
              { label: 'الحد الأدنى',   value: `${product.minStock} ${product.unit}` },
            ].map(({ label, value }) => (
              <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[textStyles.bodySmall, { color: colors.textPrimary }]}>{value}</Text>
                <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{label}</Text>
              </View>
            ))}
          </Card>

          {product.description && (
            <Card>
              <Text style={[textStyles.h4, { color: colors.textPrimary, textAlign: 'right', marginBottom: spacing[2] }]}>الوصف</Text>
              <Text style={[textStyles.bodyMedium, { color: colors.textSecondary, textAlign: 'right' }]}>
                {product.description}
              </Text>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Add to cart */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: colors.surface,
        padding: spacing[4],
        paddingBottom: insets.bottom + spacing[4],
        borderTopWidth: 1,
        borderTopColor: colors.borderLight,
      }}>
        <Button
          label="أضف إلى السلة"
          onPress={() => addItem(product)}
          variant="primary"
          fullWidth
          disabled={stockStatus === 'out_of_stock'}
          icon={<Ionicons name="cart-outline" size={18} color={colors.primaryContrast} />}
        />
      </View>

      {/* Add/Edit Image Modal */}
      <AddImageModal
        visible={addModalVisible || !!editingImage}
        onClose={() => {
          setAddModalVisible(false);
          setEditingImage(null);
        }}
        onSave={editingImage ? handleEditImage : handleAddImage}
        editImage={editingImage}
      />
    </View>
  );
}
