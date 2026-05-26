import { View, Text, Pressable } from 'react-native';
import { AlertCircle } from 'lucide-react-native';

type Props = { message: string; onRetry?: () => void };

export function ErrorBanner({ message, onRetry }: Props) {
  return (
    <View className="bg-danger/10 border border-danger rounded-xl p-4 flex-row items-center gap-3">
      <AlertCircle size={20} color="#DC2626" />
      <Text className="flex-1 text-danger text-sm">{message}</Text>
      {onRetry && (
        <Pressable onPress={onRetry}>
          <Text className="text-danger font-bold text-sm">Tentar de novo</Text>
        </Pressable>
      )}
    </View>
  );
}
