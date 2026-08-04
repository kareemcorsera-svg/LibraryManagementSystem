/**
 * Product Image Gallery Component - معرض صور المنتج المتعددة
 */

import React, { useState } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, Dimensions, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { ImageViewerModal } from './ImageViewerModal';
import type { ProductImage } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_SIZE = (SCREEN_WIDTH - spacing[4] * 2 - spacing[2] * 3) / 4;

interface ProductImageGalleryProps {
  images: ProductImage[];
  onAddImage?: () => void;
  onDeleteImage?: (imageId: string) => void;
  onSetMainImage?: (imageId: string) => void;
  onEditImage?: (image: ProductImage) => void;
  editable?: boolean;
  maxImages?: number;
}

export function ProductImageGallery({
  images,
  onAddImage,
  onDeleteImage,
  onSetMainImage,
  onEditImage,
  editable = false,
  maxImages = 10,
}: ProductImageGalleryProps) {
  const colors = useAppTheme();
  const [selectedImage, setSelectedImage] = useState<ProductImage | null>(null);
  const [loadingImageId, setLoadingImageId] = useState<string | null>(null);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const sortedImages = [...images].sort((a, b) => {
    // الصورة الرئيسية أولاً
    if (a.imageType === 'main') return -1;
    if (b.imageType === 'main') return 1;
    // ثم النوع البديل
    if (a.imageType === 'variant' && b.imageType !== 'variant') return -1;
    if (b.imageType === 'variant' && a.imageType !== 'variant') return 1;
    // ثم حسب الترتيب
    return a.displayOrder - b.displayOrder;
  });

  const handleImagePress = (image: ProductImage, index: number) => {
    if (editable) {
      setSelectedImage(image);
    } else {
      // عرض الصورة بالحجم الكامل
      setViewerIndex(index);
      setViewerVisible(true);
    }
  };

  const handleImageLongPress = (image: ProductImage) => {
    if (!editable) return;
    setSelectedImage(image);
  };

  const handleSetMain = async (image: ProductImage) => {
    if (!onSetMainImage) return;
    
    Alert.alert(
      'تعيين كصورة رئيسية',
      'هل تريد تعيين هذه الصورة كصورة رئيسية للمنتج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تعيين',
          onPress: async () => {
            setLoadingImageId(image.imageId);
            await onSetMainImage(image.imageId);
            setLoadingImageId(null);
            setSelectedImage(null);
          },
        },
      ]
    );
  };

  const handleDelete = async (image: ProductImage) => {
    if (!onDeleteImage) return;
    
    Alert.alert(
      'حذف الصورة',
      'هل أنت متأكد من حذف هذه الصورة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            setLoadingImageId(image.imageId);
            await onDeleteImage(image.imageId);
            setLoadingImageId(null);
            setSelectedImage(null);
          },
        },
      ]
    );
  };

  const canAddMore = images.length < maxImages;

  return (
    <View style={styles.container}>
      {/* Grid of Images */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {sortedImages.map((image, index) => (
          <TouchableOpacity
            key={image.imageId}
            onPress={() => handleImagePress(image, index)}
            onLongPress={() => handleImageLongPress(image)}
            style={[
              styles.imageWrapper,
              selectedImage?.imageId === image.imageId && {
                borderColor: colors.primary,
                borderWidth: 2,
              },
            ]}
          >
            <Image
              source={{ uri: image.imageUrl }}
              style={styles.image}
              resizeMode="cover"
            />
            
            {/* Badge للصورة الرئيسية */}
            {image.imageType === 'main' && (
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Ionicons name="star" size={12} color={colors.primaryContrast} />
                <Text style={[styles.badgeText, { color: colors.primaryContrast }]}>
                  رئيسية
                </Text>
              </View>
            )}

            {/* Badge للنوع البديل */}
            {image.imageType === 'variant' && image.variantName && (
              <View style={[styles.badge, { backgroundColor: colors.info }]}>
                <Text style={[styles.badgeText, { color: colors.infoContrast }]}>
                  {image.variantName}
                </Text>
              </View>
            )}

            {/* Loading indicator */}
            {loadingImageId === image.imageId && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* Add Button */}
        {editable && canAddMore && (
          <TouchableOpacity
            onPress={onAddImage}
            style={[
              styles.imageWrapper,
              styles.addButton,
              { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
            ]}
          >
            <Ionicons name="add-circle-outline" size={32} color={colors.textTertiary} />
            <Text style={[textStyles.caption, { color: colors.textTertiary, marginTop: spacing[1] }]}>
              إضافة صورة
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Image Actions */}
      {selectedImage && editable && (
        <View style={[styles.actions, { backgroundColor: colors.surface }]}>
          <Text style={[textStyles.labelMedium, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
            إجراءات الصورة
          </Text>
          
          <View style={styles.actionButtons}>
            {selectedImage.imageType !== 'main' && onSetMainImage && (
              <TouchableOpacity
                onPress={() => handleSetMain(selectedImage)}
                style={[styles.actionButton, { backgroundColor: colors.primaryLight }]}
                disabled={!!loadingImageId}
              >
                <Ionicons name="star" size={18} color={colors.primary} />
                <Text style={[textStyles.labelSmall, { color: colors.primary }]}>
                  تعيين رئيسية
                </Text>
              </TouchableOpacity>
            )}

            {onEditImage && (
              <TouchableOpacity
                onPress={() => onEditImage(selectedImage)}
                style={[styles.actionButton, { backgroundColor: colors.infoLight }]}
                disabled={!!loadingImageId}
              >
                <Ionicons name="pencil" size={18} color={colors.info} />
                <Text style={[textStyles.labelSmall, { color: colors.info }]}>
                  تعديل
                </Text>
              </TouchableOpacity>
            )}

            {onDeleteImage && (
              <TouchableOpacity
                onPress={() => handleDelete(selectedImage)}
                style={[styles.actionButton, { backgroundColor: colors.errorLight }]}
                disabled={!!loadingImageId}
              >
                <Ionicons name="trash" size={18} color={colors.error} />
                <Text style={[textStyles.labelSmall, { color: colors.error }]}>
                  حذف
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => setSelectedImage(null)}
              style={[styles.actionButton, { backgroundColor: colors.surfaceSubtle }]}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
              <Text style={[textStyles.labelSmall, { color: colors.textSecondary }]}>
                إلغاء
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Info */}
      <View style={styles.info}>
        <Text style={[textStyles.caption, { color: colors.textTertiary }]}>
          {images.length} / {maxImages} صورة
          {!editable && ' • اضغط للعرض الكامل'}
        </Text>
      </View>

      {/* Image Viewer Modal */}
      <ImageViewerModal
        visible={viewerVisible}
        images={sortedImages}
        initialIndex={viewerIndex}
        onClose={() => setViewerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
  },
  scrollContent: {
    gap: spacing[2],
    paddingHorizontal: spacing[1],
  },
  imageWrapper: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: componentRadius.card,
    overflow: 'hidden',
    position: 'relative',
    ...shadows.sm,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: spacing[1],
    right: spacing[1],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[0.5],
    paddingHorizontal: spacing[1.5],
    paddingVertical: spacing[0.5],
    borderRadius: 99,
    ...shadows.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  actions: {
    padding: spacing[3],
    borderRadius: componentRadius.card,
    ...shadows.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1.5],
    borderRadius: componentRadius.buttonSm,
  },
  info: {
    alignItems: 'center',
  },
});
