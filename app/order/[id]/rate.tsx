import { useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Star } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../../components/ui';
import { useRateOrder } from '../../../features/orders/queries';

export default function Rate() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const rate = useRateOrder();

  async function onSubmit() {
    if (stars === 0) return;
    await rate.mutateAsync({ id, stars, comment: comment || undefined });
    router.replace('/(tabs)/orders');
  }

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 gap-6 pt-8">
        <View className="gap-2">
          <Text className="text-2xl font-bold text-ink">Avalie seu pedido</Text>
          <Text className="text-base text-ink-muted">Como foi a experiência?</Text>
        </View>
        <View className="flex-row gap-2 justify-center my-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setStars(n)}>
              <Star size={40} color={n <= stars ? '#F97316' : '#A1A1A1'} fill={n <= stars ? '#F97316' : 'none'} />
            </Pressable>
          ))}
        </View>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder="Comentário (opcional)"
          placeholderTextColor="#A1A1A1"
          multiline
          className="border border-ink-subtle/40 rounded-xl p-4 text-ink min-h-24"
        />
        <Button size="lg" onPress={onSubmit} disabled={stars === 0} loading={rate.isPending}>
          Enviar avaliação
        </Button>
      </View>
    </ScreenContainer>
  );
}
