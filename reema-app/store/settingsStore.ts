import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

export const BRAND_COLORS = [
  { value: '#C7005A', label: 'وردي — ريما'  },
  { value: '#1a73e8', label: 'أزرق'          },
  { value: '#2e7d32', label: 'أخضر'          },
  { value: '#7b1fa2', label: 'بنفسجي'        },
  { value: '#e65100', label: 'برتقالي'       },
] as const;

export type BrandColor = typeof BRAND_COLORS[number]['value'];

interface SettingsStore {
  // Theme
  theme:      ThemeMode;
  brandColor: BrandColor;

  // Sales
  currency:          string;
  taxRate:           number;
  printAfterSale:    boolean;

  // Inventory
  lowStockAlert:     boolean;
  lowStockThreshold: number;

  // Invoice
  receiptFooter: string;

  // Actions
  setTheme:             (mode: ThemeMode) => void;
  setBrandColor:        (color: BrandColor) => void;
  setTaxRate:           (rate: number) => void;
  setPrintAfterSale:    (val: boolean) => void;
  setLowStockAlert:     (val: boolean) => void;
  setLowStockThreshold: (val: number) => void;
  setReceiptFooter:     (text: string) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme:             'light',
      brandColor:        '#C7005A',
      currency:          'SYP',
      taxRate:           0.15,
      printAfterSale:    true,
      lowStockAlert:     true,
      lowStockThreshold: 10,
      receiptFooter:     'شكراً لزيارتكم مكتبة ريما',

      setTheme:             (theme)             => set({ theme }),
      setBrandColor:        (brandColor)        => set({ brandColor }),
      setTaxRate:           (taxRate)           => set({ taxRate }),
      setPrintAfterSale:    (printAfterSale)    => set({ printAfterSale }),
      setLowStockAlert:     (lowStockAlert)     => set({ lowStockAlert }),
      setLowStockThreshold: (lowStockThreshold) => set({ lowStockThreshold }),
      setReceiptFooter:     (receiptFooter)     => set({ receiptFooter }),
    }),
    {
      name:    'reema-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
