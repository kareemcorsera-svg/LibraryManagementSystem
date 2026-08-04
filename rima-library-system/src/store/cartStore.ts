import { create } from 'zustand'
import type { CartItem, Product } from '../types'
import { TAX_RATE } from '../constants'

interface CartStore {
  items: CartItem[]
  discount: number
  customerId: string | null
  customerName: string | null

  addItem:        (product: Product) => void
  removeItem:     (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  setDiscount:    (discount: number) => void
  setCustomer:    (id: string, name: string) => void
  clearCart:      () => void

  // Derived helpers (functions, not getters — Zustand safe)
  getSubtotal:  () => number
  getTaxAmount: () => number
  getTotal:     () => number
  getItemCount: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items:        [],
  discount:     0,
  customerId:   null,
  customerName: null,

  addItem: (product) => {
    const { items } = get()
    const existing  = items.find((i) => i.product.id === product.id)
    if (existing) {
      set({
        items: items.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      })
    } else {
      set({ items: [...items, { product, quantity: 1, unitPrice: product.price, discount: 0 }] })
    }
  },

  removeItem: (productId) =>
    set({ items: get().items.filter((i) => i.product.id !== productId) }),

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) { get().removeItem(productId); return }
    set({ items: get().items.map((i) => i.product.id === productId ? { ...i, quantity } : i) })
  },

  setDiscount: (discount) => set({ discount }),
  setCustomer: (id, name) => set({ customerId: id, customerName: name }),
  clearCart:   () => set({ items: [], discount: 0, customerId: null, customerName: null }),

  getSubtotal:  () => get().items.reduce((s, i) => s + i.unitPrice * i.quantity - i.discount, 0),
  getTaxAmount: () => get().getSubtotal() * TAX_RATE,
  getTotal:     () => get().getSubtotal() + get().getTaxAmount() - get().discount,
  getItemCount: () => get().items.reduce((s, i) => s + i.quantity, 0),
}))
