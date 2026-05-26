import { View, Text, Image, Pressable } from 'react-native';
import { Card } from '../../../components/ui';
import { formatBRL } from '../../../lib/format';
import type { Product } from '../types';

type Props = { product: Product; onPress: () => void };

export function ProductCard({ product, onPress }: Props) {
  return (
    <Pressable onPress={onPress}>
      <Card className="flex-row gap-3">
        <Image source={{ uri: product.imageUrl }} className="w-20 h-20 rounded-xl bg-surface-alt" />
        <View className="flex-1 justify-between">
          <View>
            <Text className="font-bold text-ink text-base">{product.name}</Text>
            <Text className="text-xs text-ink-muted" numberOfLines={2}>{product.description}</Text>
          </View>
          <Text className="text-brand font-bold">{formatBRL(product.price)}</Text>
        </View>
      </Card>
    </Pressable>
  );
}
