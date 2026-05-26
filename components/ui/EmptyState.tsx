import { View, Text } from 'react-native';
import type { ReactNode } from 'react';
import { Button } from './Button';

type Props = {
  icon?: ReactNode;
  title: string;
  body?: string;
  cta?: { label: string; onPress: () => void };
};

export function EmptyState({ icon, title, body, cta }: Props) {
  return (
    <View className="flex-1 items-center justify-center px-8 gap-3">
      {icon}
      <Text className="text-xl font-bold text-ink text-center">{title}</Text>
      {body && <Text className="text-sm text-ink-muted text-center">{body}</Text>}
      {cta && <Button onPress={cta.onPress}>{cta.label}</Button>}
    </View>
  );
}
