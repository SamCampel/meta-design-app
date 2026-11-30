import { Tabs } from 'expo-router';
import { ColorValue, Text } from 'react-native';
import { useTheme } from '../../components/ui';

const icon = (glyph: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <Text style={{ color, fontSize: 18, fontWeight: '700' }}>{glyph}</Text>;
  };

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoje', tabBarIcon: icon('●') }} />
      <Tabs.Screen name="semana" options={{ title: 'Semana', tabBarIcon: icon('▦') }} />
      <Tabs.Screen name="financas" options={{ title: 'Finanças', tabBarIcon: icon('$') }} />
      <Tabs.Screen name="ideias" options={{ title: 'Ideias', tabBarIcon: icon('✦') }} />
      <Tabs.Screen name="constancia" options={{ title: 'Constância', tabBarIcon: icon('▲') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icon('☺') }} />
    </Tabs>
  );
}
