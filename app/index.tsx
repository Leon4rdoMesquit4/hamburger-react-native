import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/store';

export default function Index() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!hydrated) return;
    if (user) router.replace('/(tabs)');
    else router.replace('/(auth)/phone');
  }, [hydrated, user]);

  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <ActivityIndicator color="#F97316" />
    </View>
  );
}
