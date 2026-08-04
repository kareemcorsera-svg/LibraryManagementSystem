import api from './api'
import type { Product, Category } from '@/types'

interface ProductsResponse {
  items:      Product[]
  total:      number
  page:       number
  pageSize:   number
  totalPages: number
}

interface BackendProduct {
  productId:    number
  name:         string
  sku:          string
  barcode?:     string
  categoryId:   number
  categoryName: string
  description?: string
  price:        number
  costPrice:    number
  stock:        number
  minStock:     number
  unit:         string
  imageUrl?:    string
  stockStatus:  string
  isActive:     boolean
  createdAt:    string
}

interface BackendCategory {
  categoryId:   number
  nameAr:       string
  nameEn?:      string
  icon?:        string
  color?:       string
  productCount: number
}

function mapProduct(p: BackendProduct): Product {
  return {
    id:           p.productId.toString(),
    name:         p.name,
    sku:          p.sku,
    barcode:      p.barcode,
    categoryId:   p.categoryId.toString(),
    categoryName: p.categoryName,
    description:  p.description,
    price:        p.price,
    costPrice:    p.costPrice,
    stock:        p.stock,
    minStock:     p.minStock,
    unit:         p.unit,
    image:        p.imageUrl,
    isActive:     p.isActive,
    createdAt:    p.createdAt,
    updatedAt:    p.createdAt,
  }
}

export const productsService = {
  getProducts: async (params?: {
    search?: string
    categoryId?: string
    isActive?: boolean
    lowStock?: boolean
    page?: number
    pageSize?: number
  }) => {
    const data = await api.get<{ items: BackendProduct[]; total: number; page: number; pageSize: number; totalPages: number }>(
      '/products', {
        search:     params?.search,
        categoryId: params?.categoryId ? Number(params.categoryId) : undefined,
        isActive:   params?.isActive,
        lowStock:   params?.lowStock,
        page:       params?.page ?? 1,
        pageSize:   params?.pageSize ?? 50,
      })
    return { ...data, items: data.items.map(mapProduct) }
  },

  getProduct: async (id: string) => {
    const p = await api.get<BackendProduct>(`/products/${id}`)
    return mapProduct(p)
  },

  getCategories: async (): Promise<Category[]> => {
    const cats = await api.get<BackendCategory[]>('/products/categories')
    return cats.map(c => ({
      id:           c.categoryId.toString(),
      name:         c.nameEn ?? c.nameAr,
      nameAr:       c.nameAr,
      icon:         c.icon ?? 'cube',
      productCount: c.productCount,
    }))
  },

  createProduct: async (req: {
    name: string; sku: string; barcode?: string; categoryId: number
    description?: string; price: number; costPrice: number
    stock?: number; minStock?: number; unit?: string; imageUrl?: string
  }) => {
    return api.post<BackendProduct>('/products', req)
  },

  updateProduct: async (id: string, req: object) => {
    return api.put(`/products/${id}`, req)
  },

  deleteProduct: async (id: string) => {
    return api.delete(`/products/${id}`)
  },

  updateStock: async (id: string, quantity: number) => {
    return api.patch(`/products/${id}/stock`, { quantity })
  },
}
