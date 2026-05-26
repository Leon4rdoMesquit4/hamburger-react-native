import { View, Text } from 'react-native';
import type { ReactNode } from 'react';

type Tone = 'brand' | 'neutral' | 'success' | 'danger';

const containerByTone: Record<Tone, string> = {
  brand: 'bg-brand-50 border-brand',
  neutral: 'bg-surface-alt border-ink-subtle',
  success: 'bg-success/10 border-success',
  danger: 'bg-danger/10 border-danger',
};

const textByTone: Record<Tone, string> = {
  brand: 'text-brand-700',
  neutral: 'text-ink',
  success: 'text-success',
  danger: 'text-danger',
};

type Props = { tone?: Tone; children: ReactNode };

export function Badge({ tone = 'neutral', children }: Props) {
  return (
    <View className={`px-2 py-1 rounded-full border ${containerByTone[tone]}`}>
      <Text className={`text-xs font-bold ${textByTone[tone]}`}>{children}</Text>
    </View>
  );
}
