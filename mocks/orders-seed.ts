import type { Order } from '../features/orders/types';

export const ORDERS_SEED: Order[] = [
  {
    id: 'order_seed_1',
    userId: 'user_demo',
    origin: 'remote',
    lines: [
      {
        productId: 'p_classic',
        productName: 'Classic',
        quantity: 1,
        selectedAddons: [],
        unitPrice: 2200,
        lineTotal: 2200,
      },
    ],
    subtotal: 2200,
    total: 2200,
    pickupMode: 'counter',
    paymentMethod: 'pix',
    status: 'collected',
    etaMinutes: 12,
    qrPayload: 'HMBG-order_seed_1-user_demo',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    rating: { stars: 5, comment: 'Demais', ratedAt: new Date(Date.now() - 86_000_000).toISOString() },
  },
];
