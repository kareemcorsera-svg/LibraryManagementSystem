import api from './api'
import type { DashboardKPI, SalesTrend, TopProduct, CategoryStat } from '@/types'

interface BackendKpi {
  totalProducts:      number
  outOfStockProducts: number
  lowStockProducts:   number
  todaySales:         number
  todayInvoices:      number
  monthSales:         number
  monthInvoices:      number
  lastMonthSales:     number
  monthProfit:        number
  salesGrowth:        number
  activeCustomers:    number
  activeSuppliers:    number
}

export const reportsService = {
  getDashboardKpis: async (): Promise<DashboardKPI> => {
    const d = await api.get<BackendKpi>('/reports/dashboard')
    return {
      totalProducts:    d.totalProducts,
      todaySales:       d.todaySales,
      todaySalesGrowth: d.salesGrowth,
      monthSales:       d.monthSales,
      monthSalesGrowth: d.salesGrowth,
      profit:           d.monthProfit,
      profitGrowth:     0,
      activeCustomers:  d.activeCustomers,
      suppliers:        d.activeSuppliers,
      lowStockProducts: d.lowStockProducts,
    }
  },

  getSalesTrend: async (days = 7): Promise<SalesTrend[]> => {
    const data = await api.get<Array<{ saleDate: string; dayName: string; sales: number; profit: number }>>(
      '/reports/sales-trend', { days })
    return data.map(d => ({ date: d.dayName, sales: d.sales, profit: d.profit }))
  },

  getTopProducts: async (topN = 5): Promise<TopProduct[]> => {
    const data = await api.get<Array<{ productId: number; productName: string; quantitySold: number; revenue: number }>>(
      '/reports/top-products', { topN })
    return data.map(p => ({
      productId:   p.productId.toString(),
      productName: p.productName,
      quantitySold: p.quantitySold,
      revenue:     p.revenue,
    }))
  },

  getCategoryStats: async (): Promise<CategoryStat[]> => {
    const data = await api.get<Array<{ categoryId: number; categoryName: string; percentage: number; revenue: number }>>(
      '/reports/category-stats')
    return data.map(c => ({
      categoryId:   c.categoryId.toString(),
      categoryName: c.categoryName,
      percentage:   c.percentage,
      revenue:      c.revenue,
    }))
  },
}
