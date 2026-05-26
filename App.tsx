import { StatusBar } from 'expo-status-bar';
import { Flame } from 'lucide-react-native';
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Flame size={48} color="#ef4444" />
      <Text className="mt-4 text-xl font-bold">Hamburguer</Text>
      <StatusBar style="auto" />
    </View>
  );
}
