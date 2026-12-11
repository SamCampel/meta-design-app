import { Tabs } from 'expo-router';
import { ColorValue } from 'react-native';
import { F, IconName, TabIcon, useTheme } from '../../components/ui';

const icon = (name: IconName) =>
  function Icon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <TabIcon name={name} color={color} focused={focused} />;
  };

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.ink,
        tabBarInactiveTintColor: t.muted,
        tabBarLabelStyle: { ...F.medium, fontSize: 11, textTransform: 'lowercase' },
        tabBarStyle: {
          backgroundColor: t.card,
          borderTopWidth: 0,
          paddingTop: 6,
          boxShadow: t.dark ? '0px -1px 0px rgba(255,255,255,0.05)' : '0px -8px 24px rgba(20,20,10,0.05)',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoje', tabBarIcon: icon('hoje') }} />
      <Tabs.Screen name="semana" options={{ title: 'Semana', tabBarIcon: icon('semana') }} />
      <Tabs.Screen name="financas" options={{ title: 'Finanças', tabBarIcon: icon('financas') }} />
      <Tabs.Screen name="ideias" options={{ title: 'Ideias', tabBarIcon: icon('ideias') }} />
      <Tabs.Screen name="constancia" options={{ title: 'Constância', tabBarIcon: icon('constancia') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icon('perfil') }} />
    </Tabs>
  );
}
