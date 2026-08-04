import { create } from 'zustand';
import type { Supplier } from '@/types';

interface SupplierStore {
  suppliers:        Supplier[];
  selectedSupplier: Supplier | null;
  isLoading:        boolean;

  setSuppliers:        (suppliers: Supplier[]) => void;
  setSelectedSupplier: (s: Supplier | null) => void;
  upsertSupplier:      (s: Supplier) => void;
  removeSupplier:      (id: string) => void;
  setLoading:          (loading: boolean) => void;
}

export const useSupplierStore = create<SupplierStore>((set, get) => ({
  suppliers:        [],
  selectedSupplier: null,
  isLoading:        false,

  setSuppliers:        (suppliers) => set({ suppliers }),
  setSelectedSupplier: (s)         => set({ selectedSupplier: s }),
  setLoading:          (isLoading) => set({ isLoading }),

  upsertSupplier: (supplier) => {
    const exists = get().suppliers.find((s) => s.id === supplier.id);
    if (exists) {
      set({ suppliers: get().suppliers.map((s) => s.id === supplier.id ? supplier : s) });
    } else {
      set({ suppliers: [supplier, ...get().suppliers] });
    }
  },

  removeSupplier: (id) =>
    set({ suppliers: get().suppliers.filter((s) => s.id !== id) }),
}));
