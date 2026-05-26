import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { createOrder, getOrder, listOrders, rateOrder, updateOrderStatus } from './api';
import { STATUS_TIMINGS_MS, nextStatus, statusLabel } from './state-machine';
import { useNotificationStore } from '../notifications/store';
import type { CreateOrderInput, Order } from './types';

function notify(order: Order) {
  const add = useNotificationStore.getState().addNotification;
  if (order.status === 'accepted') {
    add({ type: 'order_accepted', orderId: order.id, title: 'Pedido aceito', body: `Pedido #${order.id.slice(-4)} foi aceito.` });
  } else if (order.status === 'ready') {
    add({ type: 'order_ready', orderId: order.id, title: 'Pronto pra retirar!', body: statusLabel(order.status) });
  }
}

function scheduleNext(queryClient: QueryClient, order: Order) {
  const next = nextStatus(order.status);
  if (!next || next === 'collected') return;
  const ms = STATUS_TIMINGS_MS[order.status];
  setTimeout(async () => {
    const updated = await updateOrderStatus(order.id, next);
    queryClient.setQueryData<Order>(['orders', order.id], updated);
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    notify(updated);
    if (next !== 'ready') scheduleNext(queryClient, updated);
  }, ms);
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrderInput) => createOrder(input),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      scheduleNext(queryClient, order);
    },
  });
}

export function useOrderQuery(id: string) {
  return useQuery({ queryKey: ['orders', id], queryFn: () => getOrder(id), enabled: !!id });
}

export function useOrdersQuery(userId: string | undefined) {
  return useQuery({
    queryKey: ['orders', { userId }],
    queryFn: () => listOrders(userId!),
    enabled: !!userId,
  });
}

export function useMarkCollected() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => updateOrderStatus(id, 'collected'),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
      const add = useNotificationStore.getState().addNotification;
      add({ type: 'order_collected', orderId: order.id, title: 'Bom apetite!', body: 'Pedido retirado.' });
      add({ type: 'rating_request', orderId: order.id, title: 'Avalie o pedido', body: 'Como foi sua experiência?' });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => updateOrderStatus(id, 'cancelled'),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
    },
  });
}

export function useRateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; stars: number; comment?: string }) =>
      rateOrder(vars.id, vars.stars, vars.comment),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
    },
  });
}
