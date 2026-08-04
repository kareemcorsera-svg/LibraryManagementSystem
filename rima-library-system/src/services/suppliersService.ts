import api from './api'
import type { Supplier } from '@/types'

interface BackendSupplier {
  supplierId:     number
  name:           string
  contactPerson?: string
  phone?:         string
  email?:         string
  address?:       string
  debtAmount:     number
  status:         string
  tags:           string[]
  createdAt:      string
}

function mapSupplier(s: BackendSupplier): Supplier {
  return {
    id:            s.supplierId.toString(),
    name:          s.name,
    contactPerson: s.contactPerson,
    phone:         s.phone,
    email:         s.email,
    address:       s.address,
    debtAmount:    s.debtAmount,
    status:        s.status as Supplier['status'],
    tags:          s.tags ?? [],
    createdAt:     s.createdAt,
  }
}

export const suppliersService = {
  getSuppliers: async (params?: { search?: string; status?: string; page?: number; pageSize?: number }) => {
    const data = await api.get<{ items: BackendSupplier[]; total: number; totalPages: number }>(
      '/suppliers', { ...params, page: params?.page ?? 1, pageSize: params?.pageSize ?? 50 })
    return { ...data, items: data.items.map(mapSupplier) }
  },

  getSupplier: async (id: string) => {
    const s = await api.get<BackendSupplier>(`/suppliers/${id}`)
    return mapSupplier(s)
  },

  createSupplier: async (req: { name: string; contactPerson?: string; phone?: string; email?: string; address?: string; tags?: string[] }) =>
    api.post<BackendSupplier>('/suppliers', req),

  updateSupplier: async (id: string, req: object) =>
    api.put(`/suppliers/${id}`, req),

  deleteSupplier: async (id: string) =>
    api.delete(`/suppliers/${id}`),

  updateDebt: async (id: string, amount: number) =>
    api.patch(`/suppliers/${id}/debt`, { amount }),
}
