import { useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { Button, Input, ScreenContainer } from '../../components/ui';
import { requestOtp } from '../../features/auth/api';
import { formatPhone } from '../../lib/format';

export default function PhoneScreen() {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const digits = phone.replace(/\D/g, '');
  const canSubmit = digits.length === 11 && !loading;

  async function onSubmit() {
    setLoading(true);
    setError(null);
    try {
      await requestOtp(digits);
      router.push({ pathname: '/(auth)/otp', params: { phone: digits } });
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
          <Text className="text-3xl font-bold text-ink">Bem-vindo</Text>
          <Text className="text-base text-ink-muted">Digite seu telefone para entrar</Text>
        </View>
        <Input
          label="Telefone"
          placeholder="(11) 99999-9999"
          keyboardType="phone-pad"
          value={digits.length === 11 ? formatPhone(digits) : phone}
          onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
          error={error ?? undefined}
        />
        <Button onPress={onSubmit} disabled={!canSubmit} loading={loading} size="lg">
          Continuar
        </Button>
      </View>
    </ScreenContainer>
  );
}
