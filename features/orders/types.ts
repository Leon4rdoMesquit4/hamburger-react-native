import type { CartLine } from '../cart/types';

export type PickupMode = 'drive' | 'counter';
export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'wallet';
export type OrderOrigin = 'qr_scan' | 'remote';

export type OrderStatus =
  | 'pending' | 'accepted' | 'preparing' | 'ready' | 'collected' | 'cancelled';

export type OrderLine = {
  productId: string;
  productName: string;
  quantity: number;
  selectedAddons: { id: string; name: string; price: number }[];
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  userId: string;
  origin: OrderOrigin;
  scanLocation?: string;
  lines: OrderLine[];
  subtotal: number;
  total: number;
  pickupMode: PickupMode;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  etaMinutes: number;
  qrPayload: string;
  createdAt: string;
  rating?: { stars: number; comment?: string; ratedAt: string };
};

export type CreateOrderInput = {
  userId: string;
  origin: OrderOrigin;
  scanLocation?: string;
  lines: CartLine[];
  pickupMode: PickupMode;
  paymentMethod: PaymentMethod;
};
