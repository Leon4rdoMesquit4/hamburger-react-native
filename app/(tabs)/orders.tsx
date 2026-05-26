import { FlatList } from 'react-native';
import { router } from 'expo-router';
import { Receipt } from 'lucide-react-native';
import { ScreenContainer, EmptyState, Skeleton } from '../../components/ui';
import { useAuthStore } from '../../features/auth/store';
import { useOrdersQuery } from '../../features/orders/queries';
import { OrderCard } from '../../features/orders/components/OrderCard';
import { useCartStore } from '../../features/cart/store';

export default function Orders() {
  const user = useAuthStore((s) => s.user);
  const { data: orders, isPending } = useOrdersQuery(user?.id);
  const addLine = useCartStore((s) => s.addLine);
  const clearCart = useCartStore((s) => s.clear);

  function onRepeat(orderId: string) {
    const o = orders?.find((x) => x.id === orderId);
    if (!o) return;
    clearCart();
    o.lines.forEach((line) => {
      addLine({
        productId: line.productId,
        quantity: line.quantity,
        selectedAddonIds: line.selectedAddons.map((a) => a.id),
        unitPrice: line.unitPrice,
      });
    });
    router.push('/cart');
  }

  if (isPending) {
    return (
      <ScreenContainer className="p-4 gap-3">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
      </ScreenContainer>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          icon={<Receipt size={48} color="#A1A1A1" />}
          title="Sem pedidos por aqui"
          body="Faça seu primeiro pedido pelo cardápio."
          cta={{ label: 'Ver cardápio', onPress: () => router.push('/catalog') }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() => router.push(`/order/${item.id}/confirmation`)}
            onRepeat={() => onRepeat(item.id)}
          />
        )}
      />
    </ScreenContainer>
  );
}
