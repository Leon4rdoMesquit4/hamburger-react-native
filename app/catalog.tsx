import { useMemo, useState } from 'react';
import { View, FlatList, Text } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer, Skeleton, ErrorBanner } from '../components/ui';
import { useProductsQuery } from '../features/catalog/queries';
import { CategoryTabs } from '../features/catalog/components/CategoryTabs';
import { ProductCard } from '../features/catalog/components/ProductCard';
import { CATEGORIES } from '../features/catalog/types';

export default function Catalog() {
  const [activeCat, setActiveCat] = useState('all');
  const { data, isPending, isError, refetch } = useProductsQuery();

  const filtered = useMemo(() => {
    if (!data) return [];
    const cat = CATEGORIES.find((c) => c.id === activeCat);
    if (!cat || cat.type === 'all') return data;
    return data.filter((p) => p.type === cat.type);
  }, [data, activeCat]);

  return (
    <ScreenContainer>
      <View className="px-6 py-4">
        <Text className="text-2xl font-bold text-ink">Cardápio</Text>
      </View>
      <CategoryTabs active={activeCat} onChange={setActiveCat} />
      {isError ? (
        <View className="px-6 mt-4">
          <ErrorBanner message="Erro ao carregar cardápio" onRetry={() => refetch()} />
        </View>
      ) : isPending ? (
        <View className="px-6 py-4 gap-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
          )}
        />
      )}
    </ScreenContainer>
  );
}
