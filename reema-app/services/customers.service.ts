import api from './api';
import type { Customer } from '@/types';

interface BC { customerId: number; fullName: string; phone?: string; email?: string; address?: string; membershipType: string; loyaltyPoints: number; totalPurchases: number; isActive: boolean; createdAt: string; }

function map(c: BC): Customer {
  return { id: c.customerId.toString(), name: c.fullName, phone: c.phone, email: c.email, address: c.address, loyaltyPoints: c.loyaltyPoints, membershipType: c.membershipType as any, totalPurchases: c.totalPurchases, isActive: c.isActive, createdAt: c.createdAt };
}

export const customersApiService = {
  getAll: async (params?: { search?: string; page?: number }) => {
    const { data } = await api.get<{ data: { items: BC[]; total: number } }>('/customers', { params: { ...params, pageSize: 100 } });
    return { items: data.data.items.map(map), total: data.data.total };
  },
  getById: async (id: string) => { const { data } = await api.get<{ data: BC }>(`/customers/${id}`); return map(data.data); },
  create: async (req: object) => { const { data } = await api.post<{ data: BC }>('/customers', req); return map(data.data); },
  update: async (id: string, req: object) => { await api.put(`/customers/${id}`, req); },
  delete: async (id: string) => { await api.delete(`/customers/${id}`); },
  addPoints: async (id: string, points: number, purchaseAmt = 0) => { await api.post(`/customers/${id}/loyalty`, { points, purchaseAmt }); },
};
