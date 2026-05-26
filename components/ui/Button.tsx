import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

type Props = {
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  children: ReactNode;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
};

const variants: Record<Variant, { container: string; text: string }> = {
  primary: { container: 'bg-brand', text: 'text-white' },
  ghost: { container: 'bg-transparent border border-ink', text: 'text-ink' },
  destructive: { container: 'bg-danger', text: 'text-white' },
};

const sizes: Record<Size, { container: string; text: string }> = {
  sm: { container: 'px-3 py-2 rounded-lg', text: 'text-sm font-semibold' },
  md: { container: 'px-4 py-3 rounded-xl', text: 'text-base font-bold' },
  lg: { container: 'px-5 py-4 rounded-xl', text: 'text-lg font-bold' },
};

export function Button({
  onPress, variant = 'primary', size = 'md',
  disabled, loading, children, iconLeft, iconRight,
}: Props) {
  const v = variants[variant];
  const s = sizes[size];
  const isInactive = disabled || loading;
  return (
    <Pressable
      onPress={isInactive ? undefined : onPress}
      className={`${v.container} ${s.container} flex-row items-center justify-center gap-2 ${isInactive ? 'opacity-50' : ''}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'destructive' ? '#fff' : '#0F0F0F'} />
      ) : (
        <>
          {iconLeft && <View>{iconLeft}</View>}
          <Text className={`${v.text} ${s.text}`}>{children}</Text>
          {iconRight && <View>{iconRight}</View>}
        </>
      )}
    </Pressable>
  );
}
