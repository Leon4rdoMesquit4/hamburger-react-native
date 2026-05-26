import { useMemo } from 'react';
import { View, FlatList, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, ShoppingCart } from 'lucide-react-native';
import { Button, ScreenContainer, EmptyState } from '../components/ui';
import { useCartStore } from '../features/cart/store';
import { useProductsQuery, useAddonsQuery } from '../features/catalog/queries';
import { CartItem } from '../features/cart/components/CartItem';
import { CartSummary } from '../features/cart/components/CartSummary';

export default function Cart() {
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore((s) => s.subtotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const { data: products = [] } = useProductsQuery();
  const { data: addons = [] } = useAddonsQuery();

  const productById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  if (lines.length === 0) {
    return (
      <ScreenContainer>
        <View className="flex-row items-center p-4">
          <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
          <Text className="text-xl font-bold ml-3 text-ink">Carrinho</Text>
        </View>
        <EmptyState
          icon={<ShoppingCart size={48} color="#A1A1A1" />}
          title="Seu carrinho está vazio"
          body="Volte ao cardápio e adicione um lanche."
          cta={{ label: 'Ver cardápio', onPress: () => router.replace('/catalog') }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Carrinho</Text>
      </View>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.lineId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => {
          const product = productById[item.productId];
          if (!product) return null;
          return (
            <CartItem
              line={item}
              product={product}
              addons={addons}
              onQtyChange={(q) => setQuantity(item.lineId, q)}
              onRemove={() => removeLine(item.lineId)}
            />
          );
        }}
      />
      <CartSummary subtotal={subtotal} />
      <View className="p-4">
        <Button size="lg" onPress={() => router.push('/checkout/pickup')}>Continuar</Button>
      </View>
    </ScreenContainer>
  );
}
