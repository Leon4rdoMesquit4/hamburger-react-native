import { delay } from '../../lib/delay';
import { newId } from '../../lib/id';
import { ORDERS_SEED } from '../../mocks/orders-seed';
import { PRODUCTS } from '../../mocks/products';
import { ADDONS } from '../../mocks/addons';
import { cartSubtotal } from '../cart/selectors';
import type { Order, CreateOrderInput, OrderLine, OrderStatus } from './types';

const STORE: Order[] = [...ORDERS_SEED];

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  await delay(800);
  const lines: OrderLine[] = input.lines.map((l) => {
    const product = PRODUCTS.find((p) => p.id === l.productId)!;
    const selectedAddons = ADDONS
      .filter((a) => l.selectedAddonIds.includes(a.id))
      .map((a) => ({ id: a.id, name: a.name, price: a.price }));
    return {
      productId: l.productId,
      productName: product.name,
      quantity: l.quantity,
      selectedAddons,
      unitPrice: l.unitPrice,
      lineTotal: l.unitPrice * l.quantity,
    };
  });
  const subtotal = cartSubtotal(input.lines);
  const id = newId('order');
  const eta = 10 + Math.floor(Math.random() * 11);
  const order: Order = {
    id,
    userId: input.userId,
    origin: input.origin,
    scanLocation: input.scanLocation,
    lines,
    subtotal,
    total: subtotal,
    pickupMode: input.pickupMode,
    paymentMethod: input.paymentMethod,
    status: 'pending',
    etaMinutes: eta,
    qrPayload: `HMBG-${id}-${input.userId}`,
    createdAt: new Date().toISOString(),
  };
  STORE.unshift(order);
  return order;
}

export async function listOrders(userId: string): Promise<Order[]> {
  await delay(250);
  return STORE.filter((o) => o.userId === userId || o.userId === 'user_demo');
}

export async function getOrder(id: string): Promise<Order> {
  await delay(150);
  const o = STORE.find((x) => x.id === id);
  if (!o) throw new Error('Pedido não encontrado');
  return o;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  await delay(50);
  const o = STORE.find((x) => x.id === id);
  if (!o) throw new Error('Pedido não encontrado');
  o.status = status;
  return o;
}

export async function rateOrder(id: string, stars: number, comment?: string): Promise<Order> {
  await delay(300);
  const o = STORE.find((x) => x.id === id);
  if (!o) throw new Error('Pedido não encontrado');
  o.rating = { stars, comment, ratedAt: new Date().toISOString() };
  return o;
}
