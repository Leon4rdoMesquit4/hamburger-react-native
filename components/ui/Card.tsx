import { View, Pressable } from 'react-native';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  className?: string;
};

export function Card({ children, onPress, className = '' }: Props) {
  const content = (
    <View className={`bg-surface border border-ink-subtle/30 rounded-2xl p-4 ${className}`}>
      {children}
    </View>
  );
  if (onPress) return <Pressable onPress={onPress}>{content}</Pressable>;
  return content;
}
