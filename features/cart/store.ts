import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage';
import { newId } from '../../lib/id';
import { cartSubtotal } from './selectors';
import type { CartLine, AddLineInput } from './types';

type CartState = {
  lines: CartLine[];
  scanLocation: string | null;
  subtotal: number;
  addLine: (input: AddLineInput) => void;
  removeLine: (lineId: string) => void;
  setQuantity: (lineId: string, qty: number) => void;
  setScanLocation: (loc: string | null) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      scanLocation: null,
      subtotal: 0,
      addLine: (input) =>
        set((state) => {
          const lines = [...state.lines, { ...input, lineId: newId('line') }];
          return { lines, subtotal: cartSubtotal(lines) };
        }),
      removeLine: (lineId) =>
        set((state) => {
          const lines = state.lines.filter((l) => l.lineId !== lineId);
          return { lines, subtotal: cartSubtotal(lines) };
        }),
      setQuantity: (lineId, qty) =>
        set((state) => {
          const lines = state.lines.map((l) =>
            l.lineId === lineId ? { ...l, quantity: Math.max(0, qty) } : l
          ).filter((l) => l.quantity > 0);
          return { lines, subtotal: cartSubtotal(lines) };
        }),
      setScanLocation: (loc) => set({ scanLocation: loc }),
      clear: () => set({ lines: [], subtotal: 0, scanLocation: null }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (s) => ({ lines: s.lines, scanLocation: s.scanLocation, subtotal: s.subtotal }),
    }
  )
);
