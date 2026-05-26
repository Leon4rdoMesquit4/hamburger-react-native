import { View } from 'react-native';

type Props = { className?: string };

export function Skeleton({ className = '' }: Props) {
  return <View className={`bg-surface-alt rounded-xl ${className}`} />;
}
