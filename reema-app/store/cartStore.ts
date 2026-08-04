/**
 * مكتبة ريما — Cart / POS Store
 * Persisted via AsyncStorage — cart survives app restarts
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartItem, Product, PaymentMethod } from '@/types';
import { TAX_RATE } from '@/constants';

interface CartStore {
  items:          CartItem[];
  discount:       number;
  customerId:     string | null;
  customerName:   string | null;
  paymentMethod:  PaymentMethod;
  notes:          string;

  // Actions
  addItem:        (product: Product) => void;
  removeItem:     (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateDiscount: (productId: string, discount: number) => void;
  setDiscount:    (discount: number) => void;
  setCustomer:    (id: string | null, name: string | null) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setNotes:       (notes: string) => void;
  clearCart:      () => void;

  // Computed (safe with Zustand get())
  getSubtotal:  () => number;
  getTaxAmount: () => number;
  getTotal:     () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
  items:         [],
  discount:      0,
  customerId:    null,
  customerName:  null,
  paymentMethod: 'cash',
  notes:         '',

  addItem: (product) => {
    const existing = get().items.find((i) => i.product.id === product.id);
    const currentQty = existing?.quantity ?? 0;
    // Don't exceed available stock
    if (currentQty >= product.stock) return;
    if (existing) {
      set({
        items: get().items.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ),
      });
    } else {
      set({
        items: [...get().items, {
          product,
          quantity:  1,
          unitPrice: product.price,
          discount:  0,
        }],
      });
    }
  },

  removeItem: (productId) =>
    set({ items: get().items.filter((i) => i.product.id !== productId) }),

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) { get().removeItem(productId); return; }
    // Don't exceed available stock
    const item = get().items.find((i) => i.product.id === productId);
    const maxStock = item?.product.stock ?? quantity;
    const safeQty = Math.min(quantity, maxStock);
    set({
      items: get().items.map((i) =>
        i.product.id === productId ? { ...i, quantity: safeQty } : i
      ),
    });
  },

  updateDiscount: (productId, discount) =>
    set({
      items: get().items.map((i) =>
        i.product.id === productId ? { ...i, discount } : i
      ),
    }),

  setDiscount:      (discount)      => set({ discount }),
  setCustomer:      (id, name)      => set({ customerId: id, customerName: name }),
  setPaymentMethod: (method)        => set({ paymentMethod: method }),
  setNotes:         (notes)         => set({ notes }),

  clearCart: () => set({
    items: [], discount: 0,
    customerId: null, customerName: null,
    notes: '', paymentMethod: 'cash',
  }),

  getSubtotal: () =>
    get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity - i.discount, 0),

  // Tax applied AFTER global discount — correct formula
  getTaxAmount: () => Math.max(0, (get().getSubtotal() - get().discount) * TAX_RATE),

  // Guard against negative total
  getTotal: () => Math.max(0, get().getSubtotal() - get().discount + get().getTaxAmount()),

  getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name:    'reema-cart',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist essential fields — computed functions can't be serialized
      partialize: (state) => ({
        items:         state.items,
        discount:      state.discount,
        customerId:    state.customerId,
        customerName:  state.customerName,
        paymentMethod: state.paymentMethod,
        notes:         state.notes,
      }),
    }
  )
);
