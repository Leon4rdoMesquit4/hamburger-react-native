import { View, Pressable, Text } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';

type Props = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
};

export function Stepper({ value, onChange, min = 0, max = 99 }: Props) {
  const canDec = value > min;
  const canInc = value < max;
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        onPress={() => canDec && onChange(value - 1)}
        className={`w-9 h-9 rounded-full items-center justify-center border ${canDec ? 'border-ink' : 'border-ink-subtle opacity-40'}`}
      >
        <Minus size={16} color="#0F0F0F" />
      </Pressable>
      <Text className="text-lg font-bold text-ink w-6 text-center">{value}</Text>
      <Pressable
        onPress={() => canInc && onChange(value + 1)}
        className={`w-9 h-9 rounded-full items-center justify-center border ${canInc ? 'border-ink' : 'border-ink-subtle opacity-40'}`}
      >
        <Plus size={16} color="#0F0F0F" />
      </Pressable>
    </View>
  );
}
