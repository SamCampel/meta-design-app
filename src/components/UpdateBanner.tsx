import * as Updates from 'expo-updates';
import { Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND } from '../lib/constants';
import { F } from './ui';

/**
 * Só no APK (release). O expo-updates procura uma versão nova toda vez que o app abre
 * e baixa em segundo plano. Quando ela chega, este aviso deixa aplicar na hora,
 * sem esperar o próximo reinício.
 */
export function UpdateBanner() {
  const { isUpdatePending } = Updates.useUpdates();
  const insets = useSafeAreaInsets();
  if (!isUpdatePending) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => Updates.reloadAsync().catch(() => {})}
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        top: insets.top + 8,
        backgroundColor: '#111111',
        borderRadius: 99,
        paddingVertical: 12,
        paddingHorizontal: 18,
        alignItems: 'center',
        boxShadow: '0px 8px 24px rgba(0,0,0,0.25)',
      }}
    >
      <Text style={[F.semibold, { color: BRAND, fontSize: 14 }]}>Nova versão pronta · toque para atualizar</Text>
    </Pressable>
  );
}
