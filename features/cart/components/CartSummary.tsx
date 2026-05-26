import { View, Text } from 'react-native';
import { formatBRL } from '../../../lib/format';

type Props = { subtotal: number };

export function CartSummary({ subtotal }: Props) {
  return (
    <View className="gap-2 p-4 border-t border-ink-subtle/20">
      <View className="flex-row justify-between">
        <Text className="text-ink-muted">Subtotal</Text>
        <Text className="text-ink">{formatBRL(subtotal)}</Text>
      </View>
      <View className="flex-row justify-between">
        <Text className="text-lg font-bold text-ink">Total</Text>
        <Text className="text-lg font-bold text-brand">{formatBRL(subtotal)}</Text>
      </View>
    </View>
  );
}
