import { create } from 'zustand';
import type { PickupMode, PaymentMethod } from './types';

type CheckoutState = {
  pickup: PickupMode | null;
  payment: PaymentMethod | null;
  setPickup: (p: PickupMode) => void;
  setPayment: (p: PaymentMethod) => void;
  reset: () => void;
};

export const useCheckoutStore = create<CheckoutState>((set) => ({
  pickup: null,
  payment: null,
  setPickup: (pickup) => set({ pickup }),
  setPayment: (payment) => set({ payment }),
  reset: () => set({ pickup: null, payment: null }),
}));
