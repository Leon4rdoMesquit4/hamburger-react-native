import { lineTotal, cartSubtotal, cartItemCount } from './selectors';
import type { CartLine } from './types';

const line = (over: Partial<CartLine> = {}): CartLine => ({
  lineId: 'l1',
  productId: 'p1',
  quantity: 1,
  selectedAddonIds: [],
  unitPrice: 1000,
  ...over,
});

describe('lineTotal', () => {
  it('multiplies unitPrice by quantity', () => {
    expect(lineTotal(line({ unitPrice: 2890, quantity: 2 }))).toBe(5780);
  });

  it('returns 0 when quantity is 0', () => {
    expect(lineTotal(line({ quantity: 0 }))).toBe(0);
  });
});

describe('cartSubtotal', () => {
  it('sums all lines', () => {
    expect(cartSubtotal([
      line({ unitPrice: 1000, quantity: 1 }),
      line({ unitPrice: 500, quantity: 2 }),
    ])).toBe(2000);
  });

  it('returns 0 for empty cart', () => {
    expect(cartSubtotal([])).toBe(0);
  });
});

describe('cartItemCount', () => {
  it('sums quantities across lines', () => {
    expect(cartItemCount([
      line({ quantity: 1 }),
      line({ quantity: 3 }),
    ])).toBe(4);
  });
});
