import { ScrollView, Pressable, Text } from 'react-native';
import { CATEGORIES, type Category } from '../types';

type Props = {
  active: string;
  onChange: (id: string) => void;
};

export function CategoryTabs({ active, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {CATEGORIES.map((c: Category) => {
        const isActive = active === c.id;
        return (
          <Pressable
            key={c.id}
            onPress={() => onChange(c.id)}
            className={`px-4 py-2 rounded-full border ${isActive ? 'bg-brand-50 border-brand' : 'border-ink-subtle'}`}
          >
            <Text className={`text-xs font-bold ${isActive ? 'text-brand-700' : 'text-ink-muted'}`}>
              {c.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
