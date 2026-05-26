import { View, Text, Image, Pressable } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { Card, Stepper } from '../../../components/ui';
import { formatBRL } from '../../../lib/format';
import type { CartLine } from '../types';
import type { Product, Addon } from '../../catalog/types';

type Props = {
  line: CartLine;
  product: Product;
  addons: Addon[];
  onQtyChange: (qty: number) => void;
  onRemove: () => void;
};

export function CartItem({ line, product, addons, onQtyChange, onRemove }: Props) {
  const selectedAddons = addons.filter((a) => line.selectedAddonIds.includes(a.id));
  return (
    <Card className="flex-row gap-3">
      <Image source={{ uri: product.imageUrl }} className="w-16 h-16 rounded-xl bg-surface-alt" />
      <View className="flex-1 gap-1">
        <View className="flex-row justify-between items-start">
          <Text className="font-bold text-ink">{product.name}</Text>
          <Pressable onPress={onRemove}>
            <Trash2 size={18} color="#6B6B6B" />
          </Pressable>
        </View>
        {selectedAddons.length > 0 && (
          <Text className="text-xs text-ink-muted">
            + {selectedAddons.map((a) => a.name).join(', ')}
          </Text>
        )}
        <View className="flex-row items-center justify-between mt-2">
          <Stepper value={line.quantity} onChange={onQtyChange} min={0} />
          <Text className="font-bold text-brand">{formatBRL(line.unitPrice * line.quantity)}</Text>
        </View>
      </View>
    </Card>
  );
}
