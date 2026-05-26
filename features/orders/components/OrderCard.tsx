import { View, Text, Pressable } from 'react-native';
import { Card, Badge } from '../../../components/ui';
import { formatBRL } from '../../../lib/format';
import { statusLabel } from '../state-machine';
import type { Order } from '../types';

type Props = {
  order: Order;
  onPress: () => void;
  onRepeat: () => void;
};

export function OrderCard({ order, onPress, onRepeat }: Props) {
  const tone =
    order.status === 'collected' ? 'success' :
    order.status === 'cancelled' ? 'danger' : 'brand';
  return (
    <Card>
      <Pressable onPress={onPress} className="gap-2">
        <View className="flex-row justify-between items-center">
          <Text className="font-bold text-ink">#{order.id.slice(-4)}</Text>
          <Badge tone={tone}>{statusLabel(order.status)}</Badge>
        </View>
        <Text className="text-sm text-ink-muted">
          {order.lines.map((l) => `${l.quantity}× ${l.productName}`).join(', ')}
        </Text>
        <Text className="text-brand font-bold">{formatBRL(order.total)}</Text>
      </Pressable>
      <Pressable onPress={onRepeat} className="mt-3 pt-3 border-t border-ink-subtle/20">
        <Text className="text-center text-brand font-bold">Pedir de novo</Text>
      </Pressable>
    </Card>
  );
}
