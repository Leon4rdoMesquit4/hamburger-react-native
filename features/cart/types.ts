export type CartLine = {
  lineId: string;
  productId: string;
  quantity: number;
  selectedAddonIds: string[];
  unitPrice: number;
};

export type Cart = {
  lines: CartLine[];
  subtotal: number;
};

export type AddLineInput = {
  productId: string;
  quantity: number;
  selectedAddonIds: string[];
  unitPrice: number;
};
