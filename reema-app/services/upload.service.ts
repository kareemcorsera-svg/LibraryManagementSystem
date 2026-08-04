/**
 * Upload Service — Handle file uploads
 */

import { Platform } from 'react-native';
import { apiClient } from './api';

/**
 * Upload product image to server
 * @param localUri - Local file URI from image picker
 * @returns Server image URL
 */
export async function uploadProductImage(localUri: string): Promise<string> {
  try {
    const formData = new FormData();

    // Prepare file for upload
    if (Platform.OS === 'web') {
      // Web: Fetch the blob and append
      const response = await fetch(localUri);
      const blob = await response.blob();
      formData.append('file', blob, 'product-image.jpg');
    } else {
      // Mobile: Use URI directly
      const filename = localUri.split('/').pop() || 'product-image.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('file', {
        uri: localUri,
        name: filename,
        type,
      } as any);
    }

    // Upload to server
    const { data } = await apiClient.post<{
      success: boolean;
      message: string;
      imageUrl: string;
      fileName: string;
    }>('/upload/product-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!data.success || !data.imageUrl) {
      throw new Error(data.message || 'فشل رفع الصورة');
    }

    // Return full URL (remove /api from base URL since images are served from root)
    const baseURL = apiClient.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseURL}${data.imageUrl}`;
  } catch (error: any) {
    console.error('Upload error:', error);
    const message = error.response?.data?.message || error.message || 'حدث خطأ أثناء رفع الصورة';
    throw new Error(message);
  }
}

/**
 * Delete product image from server
 * @param imageUrl - Server image URL to delete
 */
export async function deleteProductImage(imageUrl: string): Promise<void> {
  try {
    await apiClient.delete('/upload/product-image', {
      params: { imageUrl },
    });
  } catch (error: any) {
    console.error('Delete image error:', error);
    throw new Error(error.response?.data?.message || 'حدث خطأ أثناء حذف الصورة');
  }
}
