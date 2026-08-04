import { create } from 'zustand';
import type { Customer } from '@/types';

interface CustomerStore {
  customers:        Customer[];
  selectedCustomer: Customer | null;
  isLoading:        boolean;

  setCustomers:        (customers: Customer[]) => void;
  setSelectedCustomer: (c: Customer | null) => void;
  upsertCustomer:      (c: Customer) => void;
  removeCustomer:      (id: string) => void;
  setLoading:          (loading: boolean) => void;
}

export const useCustomerStore = create<CustomerStore>((set, get) => ({
  customers:        [],
  selectedCustomer: null,
  isLoading:        false,

  setCustomers:        (customers) => set({ customers }),
  setSelectedCustomer: (c)         => set({ selectedCustomer: c }),
  setLoading:          (isLoading) => set({ isLoading }),

  upsertCustomer: (customer) => {
    const exists = get().customers.find((c) => c.id === customer.id);
    if (exists) {
      set({ customers: get().customers.map((c) => c.id === customer.id ? customer : c) });
    } else {
      set({ customers: [customer, ...get().customers] });
    }
  },

  removeCustomer: (id) =>
    set({ customers: get().customers.filter((c) => c.id !== id) }),
}));
