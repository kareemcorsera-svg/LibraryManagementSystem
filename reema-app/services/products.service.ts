import api from './api';
import type { Product } from '@/types';

interface BackendProduct {
  productId: number; name: string; sku: string; barcode?: string;
  categoryId: number; categoryName: string; description?: string;
  price: number; costPrice: number; stock: number; minStock: number;
  unit: string; imageUrl?: string; stockStatus: string;
  isActive: boolean; createdAt: string;
}

function map(p: BackendProduct): Product {
  return {
    id: p.productId.toString(), name: p.name, sku: p.sku,
    barcode: p.barcode, categoryId: p.categoryId.toString(),
    categoryName: p.categoryName, description: p.description,
    price: p.price, costPrice: p.costPrice, stock: p.stock,
    minStock: p.minStock, unit: p.unit, image: p.imageUrl,
    isActive: p.isActive, createdAt: p.createdAt, updatedAt: p.createdAt,
  };
}

export const productsApiService = {
  getAll: async (params?: { search?: string; categoryId?: string; page?: number; pageSize?: number }) => {
    const { data } = await api.get<{ success: boolean; data: { items: BackendProduct[]; total: number } }>(
      '/products', { params: { ...params, pageSize: params?.pageSize ?? 100 } });
    return { items: data.data.items.map(map), total: data.data.total };
  },

  getById: async (id: string) => {
    const { data } = await api.get<{ data: BackendProduct }>(`/products/${id}`);
    return map(data.data);
  },

  getCategories: async () => {
    const { data } = await api.get<{ data: Array<{ categoryId: number; nameAr: string; nameEn?: string; icon?: string; productCount: number }> }>(
      '/products/categories');
    return data.data.map(c => ({
      id: c.categoryId.toString(), name: c.nameEn ?? c.nameAr,
      nameAr: c.nameAr, icon: c.icon ?? 'cube', productCount: c.productCount,
    }));
  },

  create: async (req: object) => {
    const { data } = await api.post<{ data: BackendProduct }>('/products', req);
    return map(data.data);
  },

  update: async (id: string, req: object) => {
    await api.put(`/products/${id}`, req);
  },

  delete: async (id: string) => {
    await api.delete(`/products/${id}`);
  },

  updateStock: async (id: string, quantity: number) => {
    await api.patch(`/products/${id}/stock`, { quantity });
  },

  searchByBarcode: async (barcode: string) => {
    const { data } = await api.get<{ success: boolean; data: { items: BackendProduct[]; total: number } }>(
      '/products', { params: { search: barcode, pageSize: 1 } });
    if (data.data.items.length === 0) return null;
    const product = data.data.items.find(p => p.barcode === barcode);
    return product ? map(product) : null;
  },
};
