import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../components/ui';
import { useCheckoutStore } from '../../features/orders/checkout-store';
import { useCartStore } from '../../features/cart/store';
import { useCreateOrderMutation } from '../../features/orders/queries';
import { useAuthStore } from '../../features/auth/store';
import { formatBRL } from '../../lib/format';
import type { PaymentMethod } from '../../features/orders/types';

const METHODS: { value: PaymentMethod; label: string; sub: string }[] = [
  { value: 'pix', label: 'Pix', sub: 'QR copia e cola' },
  { value: 'credit', label: 'Cartão de crédito · final 4242', sub: 'Crédito' },
  { value: 'debit', label: 'Cartão de débito · final 1234', sub: 'Débito' },
  { value: 'wallet', label: 'Google Pay', sub: 'Carteira digital' },
];

export default function Payment() {
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const subtotal = useCartStore((s) => s.subtotal);
  const lines = useCartStore((s) => s.lines);
  const scanLocation = useCartStore((s) => s.scanLocation);
  const clearCart = useCartStore((s) => s.clear);
  const pickup = useCheckoutStore((s) => s.pickup);
  const resetCheckout = useCheckoutStore((s) => s.reset);
  const user = useAuthStore((s) => s.user);
  const mutation = useCreateOrderMutation();

  async function onPay() {
    if (!method || !pickup || !user) return;
    const order = await mutation.mutateAsync({
      userId: user.id,
      origin: scanLocation ? 'qr_scan' : 'remote',
      scanLocation: scanLocation ?? undefined,
      lines,
      pickupMode: pickup,
      paymentMethod: method,
    });
    clearCart();
    resetCheckout();
    router.replace(`/order/${order.id}/confirmation`);
  }

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Pagamento</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
        {METHODS.map((m) => {
          const isOn = method === m.value;
          return (
            <Pressable
              key={m.value}
              onPress={() => setMethod(m.value)}
              className={`flex-row items-center gap-3 p-4 rounded-xl border ${isOn ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
            >
              <View className={`w-5 h-5 rounded-full border-2 items-center justify-center ${isOn ? 'border-brand bg-brand' : 'border-ink-subtle'}`}>
                {isOn && <Check size={12} color="#fff" />}
              </View>
              <View>
                <Text className="font-bold text-ink">{m.label}</Text>
                <Text className="text-xs text-ink-muted">{m.sub}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 p-4">
        <Button size="lg" onPress={onPay} disabled={!method} loading={mutation.isPending}>
          Pagar {formatBRL(subtotal)}
        </Button>
      </View>
    </ScreenContainer>
  );
}
