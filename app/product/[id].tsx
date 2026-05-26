import { useState, useMemo } from 'react';
import { View, Text, Image, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { Button, ScreenContainer, Skeleton } from '../../components/ui';
import { useProductQuery, useAddonsQuery } from '../../features/catalog/queries';
import { useCartStore } from '../../features/cart/store';
import { formatBRL } from '../../lib/format';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isPending } = useProductQuery(id);
  const { data: allAddons } = useAddonsQuery();
  const [selected, setSelected] = useState<string[]>([]);
  const addLine = useCartStore((s) => s.addLine);

  const availableAddons = useMemo(() => {
    if (!product || !allAddons) return [];
    return allAddons.filter((a) => product.addonIds.includes(a.id));
  }, [product, allAddons]);

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    const addonSum = availableAddons
      .filter((a) => selected.includes(a.id))
      .reduce((s, a) => s + a.price, 0);
    return product.price + addonSum;
  }, [product, availableAddons, selected]);

  function toggle(addonId: string) {
    setSelected((prev) => prev.includes(addonId) ? prev.filter((x) => x !== addonId) : [...prev, addonId]);
  }

  function onAdd() {
    if (!product) return;
    addLine({
      productId: product.id,
      quantity: 1,
      selectedAddonIds: selected,
      unitPrice: totalPrice,
    });
    router.back();
  }

  if (isPending || !product) {
    return (
      <ScreenContainer className="px-6 py-6 gap-4">
        <Skeleton className="h-48" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4" />
        <Skeleton className="h-4 w-3/4" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 96 }}>
        <Pressable onPress={() => router.back()} className="mb-4">
          <ArrowLeft size={24} color="#0F0F0F" />
        </Pressable>
        <Image source={{ uri: product.imageUrl }} className="w-full aspect-video rounded-2xl bg-surface-alt mb-4" />
        <Text className="text-2xl font-bold text-ink">{product.name}</Text>
        <Text className="text-base text-ink-muted mt-1">{product.description}</Text>
        <Text className="text-2xl font-bold text-brand mt-2">{formatBRL(product.price)}</Text>

        {availableAddons.length > 0 && (
          <View className="mt-6 gap-2">
            <Text className="text-base font-bold text-ink">Adicionais</Text>
            {availableAddons.map((a) => {
              const isOn = selected.includes(a.id);
              return (
                <Pressable
                  key={a.id}
                  onPress={() => toggle(a.id)}
                  className={`flex-row items-center justify-between p-3 rounded-xl border ${isOn ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
                >
                  <View className="flex-row items-center gap-2">
                    <View className={`w-5 h-5 rounded border-2 items-center justify-center ${isOn ? 'bg-brand border-brand' : 'border-ink-subtle'}`}>
                      {isOn && <Check size={14} color="#fff" />}
                    </View>
                    <Text className="text-ink">{a.name}</Text>
                  </View>
                  <Text className={`font-semibold ${a.price === 0 ? 'text-ink-muted' : 'text-ink'}`}>
                    {a.price === 0 ? 'Grátis' : `+ ${formatBRL(a.price)}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-surface border-t border-ink-subtle/20">
        <Button onPress={onAdd} size="lg">Adicionar · {formatBRL(totalPrice)}</Button>
      </View>
    </ScreenContainer>
  );
}
