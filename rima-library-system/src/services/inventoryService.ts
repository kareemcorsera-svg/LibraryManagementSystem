import api from './api'
import type { Product } from '@/types'

interface InventoryLog {
  logId: number
  productId: number
  productName: string
  type: 'add' | 'remove' | 'adjust' | 'transfer'
  quantity: number
  previousStock: number
  newStock: number
  reason?: string
  performedBy: string
  createdAt: string
}

interface InventoryProduct extends Product {
  stockStatus: string
}

export const inventoryService = {
  getProducts: async (params?: { search?: string; lowStock?: boolean }) => {
    const { data } = await api.get<{ data: { items: any[]; total: number } }>(
      '/inventory/products',
      { params }
    )
    return {
      items: data.data.items.map((p: any) => ({
        id: p.productId.toString(),
        name: p.name,
        sku: p.sku,
        categoryId: p.categoryId.toString(),
        categoryName: p.categoryName,
        stock: p.stock,
        minStock: p.minStock,
        unit: p.unit,
        costPrice: p.costPrice,
        price: p.price,
        stockStatus: p.stockStatus,
        isActive: p.isActive,
        createdAt: p.createdAt,
      })),
      total: data.data.total,
    }
  },

  getLogs: async (params?: { pageSize?: number }) => {
    const { data } = await api.get<{ data: { items: InventoryLog[]; total: number } }>(
      '/inventory/logs',
      { params: { ...params, pageSize: params?.pageSize ?? 50 } }
    )
    return data.data
  },

  adjustStock: async (req: {
    productId: number
    type: 'add' | 'remove' | 'adjust'
    quantity: number
    reason?: string
  }) => {
    await api.post('/inventory/adjust', req)
  },
}
