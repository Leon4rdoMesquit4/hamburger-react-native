import { useEffect, useRef } from 'react';
import { TextInput, View, Text } from 'react-native';

type Props = {
  value: string;
  onChange: (next: string) => void;
  length?: number;
};

export function OtpInput({ value, onChange, length = 4 }: Props) {
  const ref = useRef<TextInput>(null);

  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  const digits = value.split('').concat(Array(length).fill('')).slice(0, length);

  return (
    <View>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        className="absolute opacity-0 w-full h-full"
      />
      <View className="flex-row gap-2 justify-center">
        {digits.map((d, i) => (
          <View
            key={i}
            className={`w-12 h-14 rounded-xl border-2 items-center justify-center ${value.length === i ? 'border-brand' : 'border-ink-subtle'}`}
          >
            <Text className="text-2xl font-bold text-ink">{d}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
