import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Bell, Camera, ShoppingBag } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../components/ui';
import { useNotificationStore } from '../../features/notifications/store';

export default function Home() {
  const unread = useNotificationStore((s) => s.unreadCount);
  return (
    <ScreenContainer>
      <View className="flex-row justify-between items-center p-6">
        <Text className="text-2xl font-extrabold text-brand">HAMBURGUER</Text>
        <Pressable onPress={() => router.push('/notifications')} className="relative">
          <Bell size={24} color="#0F0F0F" />
          {unread > 0 && (
            <View className="absolute -top-1 -right-1 bg-brand rounded-full min-w-4 h-4 items-center justify-center px-1">
              <Text className="text-white text-[10px] font-bold">{unread}</Text>
            </View>
          )}
        </Pressable>
      </View>
      <View className="flex-1 px-6 gap-4 justify-center">
        <View className="items-center mb-4">
          <Text className="text-6xl">🍔</Text>
          <Text className="text-2xl font-bold mt-2 text-ink">Como vai pedir?</Text>
        </View>
        <Button size="lg" iconLeft={<Camera size={20} color="#fff" />} onPress={() => router.push('/scan')}>
          Escanear QR na loja
        </Button>
        <Button size="lg" variant="ghost" iconLeft={<ShoppingBag size={20} color="#0F0F0F" />} onPress={() => router.push('/catalog')}>
          Pedir pra retirar
        </Button>
      </View>
      <Text className="text-center text-xs text-ink-subtle pb-6">Você só paga pelo app</Text>
    </ScreenContainer>
  );
}
