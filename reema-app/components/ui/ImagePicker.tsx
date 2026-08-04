/**
 * ImagePicker Component - Handle image selection and upload for products
 */

import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import * as ExpoImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/themeContext';
import { textStyles } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { componentRadius } from '@/theme/radius';
import { uploadProductImage } from '@/services/upload.service';

interface ImagePickerProps {
  value?: string | null;
  onChange: (uri: string | null) => void;
  label?: string;
  error?: string;
}

export function ImagePicker({ value, onChange, label, error }: ImagePickerProps) {
  const colors = useAppTheme();
  const [uploading, setUploading] = useState(false);

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('صلاحية مطلوبة', 'نحتاج صلاحية الوصول للصور لرفع صورة المنتج');
        return false;
      }
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ExpoImagePicker.launchImageLibraryAsync({
        mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await handleImageUpload(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء اختيار الصورة');
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('غير متاح', 'الكاميرا غير متاحة على الويب');
      return;
    }

    const { status } = await ExpoImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('صلاحية مطلوبة', 'نحتاج صلاحية الوصول للكاميرا');
      return;
    }

    try {
      const result = await ExpoImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await handleImageUpload(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء التقاط الصورة');
    }
  };

  const handleImageUpload = async (localUri: string) => {
    setUploading(true);
    try {
      const imageUrl = await uploadProductImage(localUri);
      onChange(imageUrl);
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('خطأ', error.message || 'حدث خطأ أثناء رفع الصورة');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = () => {
    Alert.alert(
      'حذف الصورة',
      'هل تريد حذف الصورة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: () => onChange(null) },
      ]
    );
  };

  const showOptions = () => {
    if (Platform.OS === 'web') {
      pickImage();
      return;
    }

    Alert.alert(
      'اختر صورة',
      'كيف تريد إضافة صورة للمنتج؟',
      [
        { text: 'المعرض', onPress: pickImage },
        { text: 'الكاميرا', onPress: takePhoto },
        { text: 'إلغاء', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={{ gap: spacing[2] }}>
      {label && (
        <Text style={[textStyles.labelLarge, { color: colors.textPrimary, textAlign: 'right' }]}>
          {label}
        </Text>
      )}

      <View style={{
        aspectRatio: 1.5,
        borderRadius: componentRadius.card,
        backgroundColor: colors.surfaceMuted,
        overflow: 'hidden',
        borderWidth: error ? 2 : 1,
        borderColor: error ? colors.error : colors.borderLight,
      }}>
        {uploading ? (
          <View style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing[2],
          }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[textStyles.bodyMedium, { color: colors.textSecondary }]}>
              جاري رفع الصورة...
            </Text>
          </View>
        ) : value ? (
          <>
            <Image
              source={{ uri: value }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
            <View style={{
              position: 'absolute',
              top: spacing[2],
              right: spacing[2],
              flexDirection: 'row',
              gap: spacing[2],
            }}>
              <TouchableOpacity
                onPress={showOptions}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="pencil" size={18} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={removeImage}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="trash-outline" size={18} color={colors.error} />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <TouchableOpacity
            onPress={showOptions}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing[2],
            }}
          >
            <View style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: colors.primaryLight,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Ionicons name="camera-outline" size={32} color={colors.primary} />
            </View>
            <Text style={[textStyles.bodyMedium, { color: colors.textSecondary }]}>
              اضغط لإضافة صورة
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <Text style={[textStyles.caption, { color: colors.error, textAlign: 'right' }]}>
          {error}
        </Text>
      )}
    </View>
  );
}
