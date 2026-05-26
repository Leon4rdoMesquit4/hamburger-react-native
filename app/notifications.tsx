import { useEffect } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { ScreenContainer, Card, EmptyState } from '../components/ui';
import { useNotificationStore } from '../features/notifications/store';

export default function Notifications() {
  const inbox = useNotificationStore((s) => s.inbox);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  useEffect(() => {
    markAllRead();
  }, []);

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Notificações</Text>
      </View>
      {inbox.length === 0 ? (
        <EmptyState
          icon={<Bell size={48} color="#A1A1A1" />}
          title="Sem notificações"
          body="Você verá atualizações dos seus pedidos por aqui."
        />
      ) : (
        <FlatList
          data={inbox}
          keyExtractor={(n) => n.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => item.orderId && router.push(`/order/${item.orderId}/confirmation`)}>
              <Card>
                <Text className="font-bold text-ink">{item.title}</Text>
                <Text className="text-sm text-ink-muted mt-1">{item.body}</Text>
              </Card>
            </Pressable>
          )}
        />
      )}
    </ScreenContainer>
  );
}
