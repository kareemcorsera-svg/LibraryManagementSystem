import { create } from 'zustand';
import type { Product, Category } from '@/types';

interface ProductStore {
  products:       Product[];
  categories:     Category[];
  selectedProduct: Product | null;
  isLoading:      boolean;

  setProducts:        (products: Product[]) => void;
  setCategories:      (categories: Category[]) => void;
  setSelectedProduct: (product: Product | null) => void;
  upsertProduct:      (product: Product) => void;
  removeProduct:      (id: string) => void;
  setLoading:         (loading: boolean) => void;
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products:        [],
  categories:      [],
  selectedProduct: null,
  isLoading:       false,

  setProducts:        (products)   => set({ products }),
  setCategories:      (categories) => set({ categories }),
  setSelectedProduct: (product)    => set({ selectedProduct: product }),
  setLoading:         (isLoading)  => set({ isLoading }),

  upsertProduct: (product) => {
    const exists = get().products.find((p) => p.id === product.id);
    if (exists) {
      set({ products: get().products.map((p) => p.id === product.id ? product : p) });
    } else {
      set({ products: [product, ...get().products] });
    }
  },

  removeProduct: (id) =>
    set({ products: get().products.filter((p) => p.id !== id) }),
}));
