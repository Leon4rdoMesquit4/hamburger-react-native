import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
};

export function ScreenContainer({ children, className = '' }: Props) {
  return (
    <SafeAreaView className={`flex-1 bg-surface ${className}`} edges={['top', 'bottom']}>
      {children}
    </SafeAreaView>
  );
}
