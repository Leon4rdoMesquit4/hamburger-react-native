import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { Button, Card, ScreenContainer } from '../../components/ui';
import { useAuthStore } from '../../features/auth/store';
import { formatPhone } from '../../lib/format';

export default function Account() {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 gap-6 pt-8">
        <Text className="text-2xl font-bold text-ink">Sua conta</Text>
        <Card>
          <View className="gap-2">
            <Text className="text-xs uppercase tracking-wide text-ink-muted">Nome</Text>
            <Text className="text-base font-semibold text-ink">{user?.name ?? '—'}</Text>
            <Text className="text-xs uppercase tracking-wide text-ink-muted mt-3">Telefone</Text>
            <Text className="text-base font-semibold text-ink">{formatPhone(user?.phone ?? '')}</Text>
          </View>
        </Card>
        <Button
          variant="destructive"
          iconLeft={<LogOut size={18} color="#fff" />}
          onPress={() => { clear(); router.replace('/(auth)/phone'); }}
        >
          Sair
        </Button>
      </View>
    </ScreenContainer>
  );
}
