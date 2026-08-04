import api from './api'
import type { Sale, SaleItem } from '@/types'

interface BackendSaleItem {
  productId:   number
  productName: string
  sku:         string
  quantity:    number
  unitPrice:   number
  discount:    number
  taxAmount:   number
  total:       number
}

interface BackendSale {
  saleId:        number
  invoiceNumber: string
  customerId?:   number
  customerName?: string
  employeeName:  string
  subtotal:      number
  discount:      number
  tax:           number
  total:         number
  paymentMethod: string
  status:        string
  notes?:        string
  createdAt:     string
  items:         BackendSaleItem[]
}

function mapSale(s: BackendSale): Sale {
  return {
    id:            s.saleId.toString(),
    invoiceNumber: s.invoiceNumber,
    customerId:    s.customerId?.toString(),
    customerName:  s.customerName,
    employeeId:    '1',
    employeeName:  s.employeeName,
    items:         (s.items ?? []).map((i): SaleItem => ({
      productId:   i.productId.toString(),
      productName: i.productName,
      sku:         i.sku,
      quantity:    i.quantity,
      unitPrice:   i.unitPrice,
      discount:    i.discount,
      taxAmount:   i.taxAmount,
      total:       i.total,
    })),
    subtotal:      s.subtotal,
    discount:      s.discount,
    tax:           s.tax,
    total:         s.total,
    paymentMethod: s.paymentMethod as Sale['paymentMethod'],
    status:        s.status as Sale['status'],
    createdAt:     s.createdAt,
  }
}

export const salesService = {
  getSales: async (params?: {
    search?: string; status?: string
    dateFrom?: string; dateTo?: string
    page?: number; pageSize?: number
  }) => {
    const data = await api.get<{ items: BackendSale[]; total: number; totalPages: number }>(
      '/sales', { ...params, page: params?.page ?? 1, pageSize: params?.pageSize ?? 50 })
    return { ...data, items: data.items.map(mapSale) }
  },

  getSale: async (id: string) => {
    const s = await api.get<BackendSale>(`/sales/${id}`)
    return mapSale(s)
  },

  createSale: async (req: {
    customerId?:   number
    customerName?: string
    employeeId:    number
    employeeName:  string
    items:         Array<{ productId: number; quantity: number; unitPrice: number; discount?: number }>
    discount?:     number
    paymentMethod: string
    notes?:        string
    taxRate?:      number
  }) => {
    const s = await api.post<BackendSale>('/sales', req)
    return mapSale(s)
  },

  updateStatus: async (id: string, status: string) =>
    api.patch(`/sales/${id}/status`, { status }),
}
