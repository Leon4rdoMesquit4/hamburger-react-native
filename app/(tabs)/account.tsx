import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer, Button } from '../../components/ui';
import { useAuthStore } from '../../features/auth/store';

export default function Account() {
  const clear = useAuthStore((s) => s.clear);
  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 justify-center gap-6">
        <Text className="text-2xl font-bold text-ink">Sua conta</Text>
        <Button
          variant="destructive"
          onPress={() => {
            clear();
            router.replace('/(auth)/phone');
          }}
        >
          Sair
        </Button>
      </View>
    </ScreenContainer>
  );
}
