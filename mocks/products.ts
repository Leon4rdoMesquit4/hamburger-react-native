import type { Product } from '../features/catalog/types';

const BURGER_ADDONS = [
  'addon_bacon', 'addon_cheese', 'addon_onion', 'addon_egg',
  'addon_pickle', 'addon_no_onion',
];

export const PRODUCTS: Product[] = [
  {
    id: 'p_big_cheddar',
    type: 'burger',
    name: 'Big Cheddar',
    description: 'Pão brioche, blend 150g, cheddar derretido, picles, molho da casa.',
    price: 2890,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    available: true,
    addonIds: BURGER_ADDONS,
  },
  {
    id: 'p_smash_duplo',
    type: 'burger',
    name: 'Smash Duplo',
    description: 'Dois blends 90g, cheddar duplo, cebola crocante.',
    price: 3200,
    imageUrl: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400',
    available: true,
    addonIds: BURGER_ADDONS,
  },
  {
    id: 'p_classic',
    type: 'burger',
    name: 'Classic',
    description: 'Pão, blend, queijo, alface, tomate, maionese.',
    price: 2200,
    imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
    available: true,
    addonIds: BURGER_ADDONS,
  },
  {
    id: 'p_fries',
    type: 'side',
    name: 'Batata frita média',
    description: 'Porção média.',
    price: 1200,
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
    available: true,
    addonIds: [],
  },
  {
    id: 'p_coke',
    type: 'drink',
    name: 'Refrigerante 500ml',
    description: 'Lata de Coca-Cola ou Guaraná.',
    price: 800,
    imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400',
    available: true,
    addonIds: [],
  },
  {
    id: 'p_combo_big',
    type: 'combo',
    name: 'Combo Big Cheddar',
    description: 'Big Cheddar + batata + refrigerante.',
    price: 4200,
    imageUrl: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400',
    available: true,
    addonIds: [],
    comboItems: [
      { productId: 'p_big_cheddar', quantity: 1 },
      { productId: 'p_fries', quantity: 1 },
      { productId: 'p_coke', quantity: 1 },
    ],
  },
];
