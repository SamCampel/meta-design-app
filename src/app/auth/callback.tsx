import { ActivityIndicator, View } from 'react-native';

/** Rota de retorno do login Google; o layout raiz redireciona assim que a sessão existir. */
export default function AuthCallback() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
