import api from './api';

export const reportsApiService = {
  getDashboard: async () => {
    const { data } = await api.get<{ data: any }>('/reports/dashboard');
    return data.data;
  },
  getSalesTrend: async (days = 7) => {
    const { data } = await api.get<{ data: any[] }>('/reports/sales-trend', { params: { days } });
    return data.data;
  },
  getTopProducts: async (topN = 5) => {
    const { data } = await api.get<{ data: any[] }>('/reports/top-products', { params: { topN } });
    return data.data;
  },
  getCategoryStats: async () => {
    const { data } = await api.get<{ data: any[] }>('/reports/category-stats');
    return data.data;
  },
  getInventory: async () => {
    const { data } = await api.get<{ data: any }>('/reports/inventory');
    return data.data;
  },

  // ── New Detailed Reports ────────────────────────────────────
  getDetailedSalesReport: async (dateFrom?: Date, dateTo?: Date) => {
    const { data } = await api.get<{ data: any }>('/reports/sales-detailed', {
      params: {
        dateFrom: dateFrom?.toISOString(),
        dateTo: dateTo?.toISOString(),
      },
    });
    return data.data;
  },

  getProfitLossReport: async (dateFrom?: Date, dateTo?: Date) => {
    const { data } = await api.get<{ data: any }>('/reports/profit-loss', {
      params: {
        dateFrom: dateFrom?.toISOString(),
        dateTo: dateTo?.toISOString(),
      },
    });
    return data.data;
  },

  getEmployeePerformance: async (dateFrom?: Date, dateTo?: Date) => {
    const { data } = await api.get<{ data: any[] }>('/reports/employees', {
      params: {
        dateFrom: dateFrom?.toISOString(),
        dateTo: dateTo?.toISOString(),
      },
    });
    return data.data;
  },

  getTopCustomers: async (topN = 10, dateFrom?: Date, dateTo?: Date) => {
    const { data } = await api.get<{ data: any[] }>('/reports/customers-top', {
      params: {
        topN,
        dateFrom: dateFrom?.toISOString(),
        dateTo: dateTo?.toISOString(),
      },
    });
    return data.data;
  },

  getLowStockReport: async () => {
    const { data } = await api.get<{ data: any[] }>('/reports/low-stock');
    return data.data;
  },

  // Period stats — used by reports screen period filter
  getPeriodStats: async (dateFrom: string, dateTo: string) => {
    const { data } = await api.get<{ data: any }>('/reports/sales-detailed', {
      params: { dateFrom, dateTo },
    });
    const summary = data.data?.summary;
    return {
      totalSales:   summary?.totalSales   ?? 0,
      totalProfit:  summary?.totalNet     ?? 0,
      invoiceCount: summary?.totalInvoices ?? 0,
      avgInvoice:   summary?.averageInvoice ?? 0,
      growth:       0,
    };
  },
};
