import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useData } from '../../lib/data';

/** Retorno do login Google: assim que a sessão existir, volta para o início. */
export default function AuthCallback() {
  const { session } = useData();
  if (session) return <Redirect href="/" />;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
