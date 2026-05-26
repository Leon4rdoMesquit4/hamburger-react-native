import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../components/ui';
import { useCartStore } from '../features/cart/store';
import { delay } from '../lib/delay';

export default function Scan() {
  const setScanLocation = useCartStore((s) => s.setScanLocation);

  useEffect(() => {
    (async () => {
      await delay(1500);
      setScanLocation('drive-1');
      router.replace('/catalog');
    })();
  }, []);

  return (
    <ScreenContainer className="bg-ink">
      <View className="flex-1 items-center justify-center gap-6">
        <View className="w-64 h-64 border-4 border-brand rounded-2xl" />
        <Text className="text-white text-sm">Aponte para o QR exposto na loja</Text>
        <ActivityIndicator color="#F97316" />
      </View>
    </ScreenContainer>
  );
}
