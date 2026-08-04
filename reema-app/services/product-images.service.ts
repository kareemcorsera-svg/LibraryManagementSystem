/**
 * Product Images Service - خدمة إدارة صور المنتج المتعددة
 */

import api from './api';
import type { ProductImage, ProductImageType } from '@/types';

interface BackendProductImage {
  imageId: number;
  productId: number;
  imageUrl: string;
  imageType: string;
  displayOrder: number;
  altText?: string;
  caption?: string;
  variantName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function mapImage(img: BackendProductImage): ProductImage {
  return {
    imageId: img.imageId.toString(),
    productId: img.productId.toString(),
    imageUrl: img.imageUrl,
    imageType: img.imageType as ProductImageType,
    displayOrder: img.displayOrder,
    altText: img.altText,
    caption: img.caption,
    variantName: img.variantName,
    isActive: img.isActive,
    createdAt: img.createdAt,
    updatedAt: img.updatedAt,
  };
}

export interface AddProductImageRequest {
  imageUrl: string;
  imageType?: ProductImageType;
  displayOrder?: number;
  altText?: string;
  caption?: string;
  variantName?: string;
}

export interface UpdateProductImageRequest {
  imageType?: ProductImageType;
  displayOrder?: number;
  altText?: string;
  caption?: string;
  variantName?: string;
  isActive?: boolean;
}

export const productImagesService = {
  /**
   * جلب جميع صور المنتج
   */
  getAll: async (productId: string, type?: ProductImageType): Promise<ProductImage[]> => {
    const { data } = await api.get<{ data: BackendProductImage[] }>(
      `/products/${productId}/images`,
      { params: { type } }
    );
    return data.data.map(mapImage);
  },

  /**
   * إضافة صورة جديدة للمنتج
   */
  add: async (productId: string, req: AddProductImageRequest): Promise<ProductImage> => {
    const { data } = await api.post<{ data: BackendProductImage }>(
      `/products/${productId}/images`,
      {
        imageUrl: req.imageUrl,
        imageType: req.imageType || 'gallery',
        displayOrder: req.displayOrder || 0,
        altText: req.altText,
        caption: req.caption,
        variantName: req.variantName,
      }
    );
    return mapImage(data.data);
  },

  /**
   * تحديث معلومات صورة
   */
  update: async (
    productId: string,
    imageId: string,
    req: UpdateProductImageRequest
  ): Promise<void> => {
    await api.put(`/products/${productId}/images/${imageId}`, req);
  },

  /**
   * حذف صورة
   */
  delete: async (productId: string, imageId: string, hardDelete = false): Promise<void> => {
    await api.delete(`/products/${productId}/images/${imageId}`, {
      params: { hardDelete },
    });
  },

  /**
   * تعيين صورة كصورة رئيسية
   */
  setMain: async (productId: string, imageId: string): Promise<void> => {
    await api.put(`/products/${productId}/images/${imageId}/set-main`);
  },

  /**
   * إعادة ترتيب الصور
   */
  reorder: async (productId: string, imageIds: string[]): Promise<void> => {
    await api.put(`/products/${productId}/images/reorder`, {
      imageIds: imageIds.map((id) => parseInt(id)),
    });
  },
};
