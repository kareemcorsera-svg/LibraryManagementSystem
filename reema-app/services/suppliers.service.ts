import api from './api';
import type { Supplier } from '@/types';

interface BS { supplierId: number; name: string; contactPerson?: string; phone?: string; email?: string; address?: string; debtAmount: number; status: string; tags: string[]; createdAt: string; }

function map(s: BS): Supplier {
  return { id: s.supplierId.toString(), name: s.name, contactPerson: s.contactPerson, phone: s.phone, email: s.email, address: s.address, debtAmount: s.debtAmount, status: s.status as any, tags: s.tags ?? [], createdAt: s.createdAt };
}

export const suppliersApiService = {
  getAll: async (params?: { search?: string; status?: string; pageSize?: number }) => {
    const { data } = await api.get<{ data: { items: BS[]; total: number } }>('/suppliers', { params: { ...params, pageSize: params?.pageSize ?? 100 } });
    return { items: data.data.items.map(map), total: data.data.total };
  },
  getById: async (id: string) => {
    const { data } = await api.get<{ data: BS }>(`/suppliers/${id}`);
    return map(data.data);
  },
  create:     async (req: object) => { const { data } = await api.post<{ data: BS }>('/suppliers', req); return map(data.data); },
  update:     async (id: string, req: object) => { await api.put(`/suppliers/${id}`, req); },
  delete:     async (id: string) => { await api.delete(`/suppliers/${id}`); },
  updateDebt: async (id: string, amount: number) => { await api.patch(`/suppliers/${id}/debt`, { amount }); },
};
