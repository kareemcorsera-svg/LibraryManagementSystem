import api from './api'
import type { Customer } from '@/types'

interface BackendCustomer {
  customerId:     number
  fullName:       string
  phone?:         string
  email?:         string
  address?:       string
  membershipType: string
  loyaltyPoints:  number
  totalPurchases: number
  isActive:       boolean
  createdAt:      string
}

function mapCustomer(c: BackendCustomer): Customer {
  return {
    id:             c.customerId.toString(),
    name:           c.fullName,
    phone:          c.phone,
    email:          c.email,
    address:        c.address,
    membershipType: c.membershipType as Customer['membershipType'],
    loyaltyPoints:  c.loyaltyPoints,
    totalPurchases: c.totalPurchases,
    isActive:       c.isActive,
    createdAt:      c.createdAt,
  }
}

export const customersService = {
  getCustomers: async (params?: { search?: string; membershipType?: string; page?: number; pageSize?: number }) => {
    const data = await api.get<{ items: BackendCustomer[]; total: number; totalPages: number }>(
      '/customers', { ...params, page: params?.page ?? 1, pageSize: params?.pageSize ?? 50 })
    return { ...data, items: data.items.map(mapCustomer) }
  },

  getCustomer: async (id: string) => {
    const c = await api.get<BackendCustomer>(`/customers/${id}`)
    return mapCustomer(c)
  },

  createCustomer: async (req: { fullName: string; phone?: string; email?: string; address?: string }) =>
    api.post<BackendCustomer>('/customers', req),

  updateCustomer: async (id: string, req: object) =>
    api.put(`/customers/${id}`, req),

  deleteCustomer: async (id: string) =>
    api.delete(`/customers/${id}`),

  addLoyaltyPoints: async (id: string, points: number, purchaseAmt = 0) =>
    api.post(`/customers/${id}/loyalty`, { points, purchaseAmt }),
}
