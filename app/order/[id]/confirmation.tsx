import { View, Text, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, ScreenContainer, Skeleton, Badge } from '../../../components/ui';
import { useOrderQuery, useCancelOrder, useMarkCollected } from '../../../features/orders/queries';
import { STATUS_FLOW, statusLabel } from '../../../features/orders/state-machine';
import { formatMinutes } from '../../../lib/format';

export default function Confirmation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isPending } = useOrderQuery(id);
  const cancel = useCancelOrder();
  const collected = useMarkCollected();

  if (isPending || !order) {
    return (
      <ScreenContainer className="px-6 py-6 gap-4">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-48" />
        <Skeleton className="h-32" />
      </ScreenContainer>
    );
  }

  const canCancel = order.status === 'pending' || order.status === 'accepted';
  const canCollect = order.status === 'ready';

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <View className="items-center">
          <Text className="text-xs text-ink-muted uppercase tracking-widest">Número do pedido</Text>
          <Text className="text-5xl font-extrabold text-ink mt-1">#{order.id.slice(-4)}</Text>
        </View>

        <View className="bg-ink p-4 rounded-2xl items-center">
          <Text className="text-white text-sm">Pronto em</Text>
          <Text className="text-white text-3xl font-bold">{formatMinutes(order.etaMinutes)}</Text>
        </View>

        <View className="items-center gap-2">
          <View className="w-40 h-40 bg-ink rounded-2xl" />
          <Text className="text-xs text-ink-muted text-center">Mostre este QR na retirada</Text>
          <Text className="text-[10px] text-ink-subtle">{order.qrPayload}</Text>
        </View>

        <View className="gap-2 mt-2">
          {STATUS_FLOW.map((s) => {
            const idx = STATUS_FLOW.indexOf(s);
            const curIdx = STATUS_FLOW.indexOf(order.status);
            const done = idx < curIdx;
            const active = idx === curIdx;
            return (
              <View key={s} className="flex-row items-center gap-3">
                <View className={`w-3 h-3 rounded-full ${done || active ? 'bg-brand' : 'bg-ink-subtle/30'}`} />
                <Text className={`${active ? 'font-bold' : ''} text-ink`}>{statusLabel(s)}</Text>
              </View>
            );
          })}
        </View>

        <View className="gap-2 mt-4">
          {canCollect && (
            <Button size="lg" onPress={() => collected.mutate(order.id)} loading={collected.isPending}>
              Já retirei
            </Button>
          )}
          {canCancel && (
            <Button variant="ghost" onPress={() => cancel.mutate(order.id)} loading={cancel.isPending}>
              Cancelar pedido
            </Button>
          )}
          {order.status === 'collected' && (
            <Button onPress={() => router.push(`/order/${order.id}/rate`)}>Avaliar pedido</Button>
          )}
          {order.status === 'cancelled' && (
            <Badge tone="danger">Pedido cancelado</Badge>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
