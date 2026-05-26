import { useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, OtpInput, ScreenContainer } from '../../components/ui';
import { verifyOtp } from '../../features/auth/api';
import { useAuthStore } from '../../features/auth/store';
import { formatPhone } from '../../lib/format';

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setSession = useAuthStore((s) => s.setSession);

  async function onVerify() {
    if (!phone) return;
    setLoading(true);
    setError(null);
    try {
      const session = await verifyOtp(phone, code);
      setSession(session.user, session.token);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e?.message ?? 'Erro');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 justify-center gap-6">
        <View className="gap-2">
          <Text className="text-3xl font-bold text-ink">Confirme</Text>
          <Text className="text-base text-ink-muted">
            Enviamos um código para {formatPhone(phone ?? '')}{'\n'}
            <Text className="text-xs italic">(Protótipo: use 0000)</Text>
          </Text>
        </View>
        <OtpInput value={code} onChange={setCode} length={4} />
        {error && <Text className="text-danger text-sm text-center">{error}</Text>}
        <Button onPress={onVerify} disabled={code.length !== 4 || loading} loading={loading} size="lg">
          Verificar
        </Button>
      </View>
    </ScreenContainer>
  );
}
