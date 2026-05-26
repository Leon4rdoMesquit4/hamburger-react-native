import { useQuery } from '@tanstack/react-query';
import { getProduct, listProducts, listAddons } from './api';

export function useProductsQuery() {
  return useQuery({ queryKey: ['products'], queryFn: listProducts });
}

export function useProductQuery(id: string) {
  return useQuery({ queryKey: ['products', id], queryFn: () => getProduct(id), enabled: !!id });
}

export function useAddonsQuery() {
  return useQuery({ queryKey: ['addons'], queryFn: listAddons });
}
