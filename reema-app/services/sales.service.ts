import api from './api';
import type { Sale } from '@/types';

interface BS { saleId: number; invoiceNumber: string; customerId?: number; customerName?: string; employeeName: string; subtotal: number; discount: number; tax: number; total: number; paymentMethod: string; status: string; notes?: string; createdAt: string; items: Array<{ productId: number; productName: string; sku: string; quantity: number; unitPrice: number; discount: number; taxAmount: number; total: number }>; }

function map(s: BS): Sale {
  return {
    id: s.saleId.toString(), invoiceNumber: s.invoiceNumber,
    customerId: s.customerId?.toString(), customerName: s.customerName,
    employeeId: '1', employeeName: s.employeeName,
    items: (s.items ?? []).map(i => ({ productId: i.productId.toString(), productName: i.productName, sku: i.sku, quantity: i.quantity, unitPrice: i.unitPrice, discount: i.discount, taxAmount: i.taxAmount, total: i.total })),
    subtotal: s.subtotal, discount: s.discount, tax: s.tax, total: s.total,
    paymentMethod: s.paymentMethod as any, status: s.status as any, createdAt: s.createdAt,
  };
}

export const salesApiService = {
  getAll: async (params?: { search?: string; status?: string; page?: number }) => {
    const { data } = await api.get<{ data: { items: BS[]; total: number } }>('/sales', { params: { ...params, pageSize: 50 } });
    return { items: data.data.items.map(map), total: data.data.total };
  },
  getById: async (id: string) => { const { data } = await api.get<{ data: BS }>(`/sales/${id}`); return map(data.data); },
  create: async (req: { employeeId: number; employeeName: string; customerId?: number; customerName?: string; items: Array<{ productId: number; quantity: number; unitPrice: number; discount?: number }>; discount?: number; paymentMethod: string; taxRate?: number; notes?: string }) => {
    const { data } = await api.post<{ data: BS }>('/sales', req);
    return map(data.data);
  },
  updateStatus: async (id: string, status: string) => { await api.patch(`/sales/${id}/status`, { status }); },
  refund: async (id: string) => {
    const { data } = await api.post<{ data: BS }>(`/sales/${id}/refund`);
    return map(data.data);
  },
};
