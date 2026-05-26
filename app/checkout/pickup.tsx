import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Car, Store } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../components/ui';
import { useCartStore } from '../../features/cart/store';
import { useCheckoutStore } from '../../features/orders/checkout-store';

export default function Pickup() {
  const scanLocation = useCartStore((s) => s.scanLocation);
  const setPickup = useCheckoutStore((s) => s.setPickup);
  const [mode, setMode] = useState<'drive' | 'counter' | null>(null);

  useEffect(() => {
    if (scanLocation) {
      const inferred = scanLocation.startsWith('drive') ? 'drive' : 'counter';
      setPickup(inferred);
      router.replace('/checkout/payment');
    }
  }, [scanLocation]);

  function onContinue() {
    if (!mode) return;
    setPickup(mode);
    router.push('/checkout/payment');
  }

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Como vai retirar?</Text>
      </View>
      <View className="px-6 gap-3 mt-4">
        <Pressable
          onPress={() => setMode('drive')}
          className={`p-6 rounded-2xl border-2 flex-row items-center gap-4 ${mode === 'drive' ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
        >
          <Car size={32} color={mode === 'drive' ? '#F97316' : '#0F0F0F'} />
          <View>
            <Text className="font-bold text-ink text-lg">Drive-through</Text>
            <Text className="text-sm text-ink-muted">Retire sem sair do carro</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => setMode('counter')}
          className={`p-6 rounded-2xl border-2 flex-row items-center gap-4 ${mode === 'counter' ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
        >
          <Store size={32} color={mode === 'counter' ? '#F97316' : '#0F0F0F'} />
          <View>
            <Text className="font-bold text-ink text-lg">Balcão</Text>
            <Text className="text-sm text-ink-muted">Retire no caixa rápido</Text>
          </View>
        </Pressable>
      </View>
      <View className="absolute bottom-0 left-0 right-0 p-4">
        <Button size="lg" onPress={onContinue} disabled={!mode}>Continuar</Button>
      </View>
    </ScreenContainer>
  );
}
