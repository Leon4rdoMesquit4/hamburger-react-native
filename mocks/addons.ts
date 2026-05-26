import type { Addon } from '../features/catalog/types';

export const ADDONS: Addon[] = [
  { id: 'addon_bacon', name: 'Bacon extra', price: 400 },
  { id: 'addon_cheese', name: 'Queijo cheddar extra', price: 300 },
  { id: 'addon_onion', name: 'Cebola caramelizada', price: 200 },
  { id: 'addon_egg', name: 'Ovo', price: 200 },
  { id: 'addon_pickle', name: 'Picles', price: 100 },
  { id: 'addon_no_onion', name: 'Sem cebola', price: 0 },
];
