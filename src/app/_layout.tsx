import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DataProvider, useData } from '../lib/data';

function Gate() {
  const { session, profile, loading } = useData();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const first = segments[0] as string | undefined;
    if (!session) {
      if (first !== 'login') router.replace('/login');
    } else if (!profile) {
      if (first !== 'onboarding') router.replace('/onboarding');
    } else if (first === 'login' || first === 'onboarding' || first === 'auth') {
      router.replace('/');
    }
  }, [session, profile, loading, segments, router]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DataProvider>
        <StatusBar style="auto" />
        <Gate />
      </DataProvider>
    </SafeAreaProvider>
  );
}
