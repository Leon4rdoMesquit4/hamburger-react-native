export type ProductType = 'burger' | 'side' | 'drink' | 'dessert' | 'combo';

export type ComboItem = { productId: string; quantity: number };

export type Product = {
  id: string;
  type: ProductType;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  available: boolean;
  addonIds: string[];
  comboItems?: ComboItem[];
};

export type Addon = {
  id: string;
  name: string;
  price: number;
};

export type Category = {
  id: string;
  label: string;
  type: ProductType | 'all';
};

export const CATEGORIES: Category[] = [
  { id: 'all', label: 'Todos', type: 'all' },
  { id: 'cat_burger', label: 'Hambúrgueres', type: 'burger' },
  { id: 'cat_combo', label: 'Combos', type: 'combo' },
  { id: 'cat_side', label: 'Acompanhamentos', type: 'side' },
  { id: 'cat_drink', label: 'Bebidas', type: 'drink' },
];
