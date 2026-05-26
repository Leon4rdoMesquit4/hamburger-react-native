import { View, Text } from 'react-native';
import { ScreenContainer } from '../../components/ui';

export default function Home() {
  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 items-center justify-center">
        <Text className="text-xl font-bold text-ink">Home (em construção)</Text>
      </View>
    </ScreenContainer>
  );
}
