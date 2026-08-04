import api from './api';

export const inventoryApiService = {
  getProducts: async (params?: { search?: string; lowStock?: boolean }) => {
    const { data } = await api.get<{ data: { items: any[]; total: number } }>(
      '/inventory/products', { params });
    // Map productId → id so adjustStock gets the correct numeric ID
    const items = (data.data.items ?? []).map((p: any) => ({
      ...p,
      id: p.productId?.toString() ?? p.id,
    }));
    return { items, total: data.data.total };
  },

  getLogs: async (params?: { productId?: number; type?: string; page?: number; pageSize?: number }) => {
    const { data } = await api.get<{ data: { items: any[]; total: number } }>(
      '/inventory/logs', { params: { ...params, pageSize: params?.pageSize ?? 30 } });
    return data.data;
  },

  adjustStock: async (req: {
    productId: number;
    type: 'add' | 'remove' | 'adjust';
    quantity: number;
    reason?: string;
  }) => {
    const { data } = await api.post<{ message: string }>('/inventory/adjust', req);
    return data;
  },
};
