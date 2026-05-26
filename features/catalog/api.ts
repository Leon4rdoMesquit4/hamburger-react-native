import { delay } from '../../lib/delay';
import { PRODUCTS } from '../../mocks/products';
import { ADDONS } from '../../mocks/addons';
import type { Product, Addon } from './types';

export async function listProducts(): Promise<Product[]> {
  await delay(300);
  return PRODUCTS;
}

export async function getProduct(id: string): Promise<Product> {
  await delay(200);
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error('Produto não encontrado');
  return p;
}

export async function listAddons(): Promise<Addon[]> {
  await delay(150);
  return ADDONS;
}
