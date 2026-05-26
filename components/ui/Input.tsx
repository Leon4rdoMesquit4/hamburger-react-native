import { TextInput, View, Text } from 'react-native';
import type { TextInputProps } from 'react-native';

type Props = TextInputProps & {
  label?: string;
  error?: string;
};

export function Input({ label, error, className = '', ...rest }: Props) {
  return (
    <View className="gap-1">
      {label && <Text className="text-sm font-semibold text-ink">{label}</Text>}
      <TextInput
        placeholderTextColor="#A1A1A1"
        className={`border rounded-xl px-4 py-3 text-base text-ink ${error ? 'border-danger' : 'border-ink-subtle'} ${className}`}
        {...rest}
      />
      {error && <Text className="text-xs text-danger">{error}</Text>}
    </View>
  );
}
