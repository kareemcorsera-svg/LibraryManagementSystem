/**
 * Add/Edit Image Modal - نافذة إضافة/تعديل صورة منتج
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { ImagePicker } from '@/components/ui/ImagePicker';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { Ionicons } from '@expo/vector-icons';
import type { ProductImage, ProductImageType, SelectOption } from '@/types';
import { uploadService } from '@/services/upload.service';

interface AddImageModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: {
    imageUrl: string;
    imageType: ProductImageType;
    displayOrder: number;
    altText?: string;
    caption?: string;
    variantName?: string;
  }) => Promise<void>;
  editImage?: ProductImage | null;
}

const IMAGE_TYPE_OPTIONS: SelectOption[] = [
  { value: 'gallery', label: 'صورة عادية' },
  { value: 'main', label: 'صورة رئيسية' },
  { value: 'variant', label: 'نوع بديل (Variant)' },
];

export function AddImageModal({
  visible,
  onClose,
  onSave,
  editImage,
}: AddImageModalProps) {
  const colors = useAppTheme();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageType, setImageType] = useState<ProductImageType>('gallery');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [variantName, setVariantName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editImage) {
      setImageUri(editImage.imageUrl);
      setImageType(editImage.imageType);
      setDisplayOrder(editImage.displayOrder.toString());
      setAltText(editImage.altText || '');
      setCaption(editImage.caption || '');
      setVariantName(editImage.variantName || '');
    } else {
      resetForm();
    }
  }, [editImage, visible]);

  const resetForm = () => {
    setImageUri(null);
    setImageType('gallery');
    setDisplayOrder('0');
    setAltText('');
    setCaption('');
    setVariantName('');
  };

  const handleImageChange = async (uri: string | null) => {
    if (!uri) {
      setImageUri(null);
      return;
    }

    try {
      setUploading(true);
      const uploadedUrl = await uploadService.uploadProductImage(uri);
      setImageUri(uploadedUrl);
    } catch (error) {
      Alert.alert('خطأ', 'فشل رفع الصورة');
      console.error('Image upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!imageUri) {
      Alert.alert('تنبيه', 'يرجى اختيار صورة');
      return;
    }

    if (imageType === 'variant' && !variantName.trim()) {
      Alert.alert('تنبيه', 'يرجى إدخال اسم النوع البديل');
      return;
    }

    try {
      setSaving(true);
      await onSave({
        imageUrl: imageUri,
        imageType,
        displayOrder: parseInt(displayOrder) || 0,
        altText: altText.trim() || undefined,
        caption: caption.trim() || undefined,
        variantName: variantName.trim() || undefined,
      });
      resetForm();
      onClose();
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل حفظ الصورة');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving && !uploading) {
      resetForm();
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      onClose={handleClose}
      title={editImage ? 'تعديل الصورة' : 'إضافة صورة جديدة'}
      size="lg"
      scrollable
    >
      <View style={{ gap: spacing[4] }}>
        {/* Image Picker */}
        <ImagePicker
          label="الصورة"
          value={imageUri}
          onChange={handleImageChange}
          uploading={uploading}
        />

        {/* Image Type */}
        <Select
          label="نوع الصورة"
          value={imageType}
          options={IMAGE_TYPE_OPTIONS}
          onChange={(value) => setImageType(value as ProductImageType)}
        />

        {/* Variant Name - only for variant type */}
        {imageType === 'variant' && (
          <Input
            label="اسم النوع البديل"
            value={variantName}
            onChangeText={setVariantName}
            placeholder="مثال: اللون الأحمر، الحجم الكبير"
            required
            rightIcon={<Ionicons name="color-palette-outline" size={18} color={colors.textTertiary} />}
          />
        )}

        {/* Display Order */}
        <Input
          label="ترتيب العرض"
          value={displayOrder}
          onChangeText={setDisplayOrder}
          placeholder="0"
          keyboardType="numeric"
          rightIcon={<Ionicons name="reorder-three-outline" size={18} color={colors.textTertiary} />}
        />

        {/* Alt Text */}
        <Input
          label="النص البديل (Alt Text)"
          value={altText}
          onChangeText={setAltText}
          placeholder="وصف الصورة للوصولية"
          rightIcon={<Ionicons name="text-outline" size={18} color={colors.textTertiary} />}
        />

        {/* Caption */}
        <Input
          label="التعليق"
          value={caption}
          onChangeText={setCaption}
          placeholder="تعليق اختياري على الصورة"
          multiline
          numberOfLines={2}
          style={{ height: 60, textAlignVertical: 'top' }}
        />

        {/* Info */}
        <View style={{
          backgroundColor: colors.infoLight,
          padding: spacing[3],
          borderRadius: 8,
          gap: spacing[1],
        }}>
          <Text style={[textStyles.labelSmall, { color: colors.info }]}>
            💡 ملاحظة
          </Text>
          <Text style={[textStyles.caption, { color: colors.infoDark }]}>
            • الصورة الرئيسية تظهر أولاً في صفحة المنتج{'\n'}
            • النوع البديل (Variant) للألوان والأحجام المختلفة{'\n'}
            • ترتيب العرض يحدد ترتيب الصور في المعرض
          </Text>
        </View>

        {/* Actions */}
        <View style={{ flexDirection: 'row', gap: spacing[3] }}>
          <Button
            label="إلغاء"
            onPress={handleClose}
            variant="outline"
            style={{ flex: 1 }}
            disabled={uploading || saving}
          />
          <Button
            label={editImage ? 'حفظ التعديلات' : 'إضافة الصورة'}
            onPress={handleSave}
            variant="primary"
            style={{ flex: 2 }}
            loading={uploading || saving}
            icon={<Ionicons name={editImage ? 'save-outline' : 'add-circle-outline'} size={18} color={colors.primaryContrast} />}
          />
        </View>
      </View>
    </Modal>
  );
}
