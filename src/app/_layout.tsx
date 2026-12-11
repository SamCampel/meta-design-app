import {
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DataProvider, useData } from '../lib/data';

/**
 * Navegação sempre montada; quem decide qual tela aparece são os guards:
 * - sem sessão → login
 * - com sessão e sem perfil → onboarding
 * - com sessão e perfil → abas
 */
function RootStack() {
  const { session, profile, loading } = useData();
  const signedIn = !!session;
  const ready = signedIn && !!profile;

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !profile}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={ready}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Screen name="auth/callback" />
      </Stack>
      {loading ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(12,12,12,0.4)',
          }}
        >
          <ActivityIndicator size="large" color="#CDF24B" />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  const dark = useColorScheme() === 'dark';
  const [fontsLoaded, fontError] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  // Segura a primeira pintura até a fonte chegar (se falhar, segue com a do sistema).
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: dark ? '#0C0C0C' : '#EDEDE8' }} />;

  return (
    <SafeAreaProvider>
      <DataProvider>
        <StatusBar style="auto" />
        <RootStack />
      </DataProvider>
    </SafeAreaProvider>
  );
}
