import type { OrderStatus } from './types';

export const STATUS_FLOW: OrderStatus[] = ['pending', 'accepted', 'preparing', 'ready', 'collected'];

export function nextStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

export function statusLabel(s: OrderStatus): string {
  switch (s) {
    case 'pending': return 'Pedido enviado';
    case 'accepted': return 'Aceito';
    case 'preparing': return 'Em preparo';
    case 'ready': return 'Pronto pra retirar';
    case 'collected': return 'Retirado';
    case 'cancelled': return 'Cancelado';
  }
}

export const STATUS_TIMINGS_MS: Record<OrderStatus, number> = {
  pending: 3_000,
  accepted: 5_000,
  preparing: 30_000,
  ready: 0,
  collected: 0,
  cancelled: 0,
};
