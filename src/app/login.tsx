import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, useTheme } from '../components/ui';
import { signInWithGoogle } from '../lib/auth';

export default function Login() {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function login() {
    setBusy(true);
    setErr(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Não foi possível entrar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.accent }}>
      <View style={{ flex: 1, padding: 28, justifyContent: 'flex-end', gap: 16 }}>
        <Text style={{ color: '#fff', fontSize: 44, fontWeight: '800', lineHeight: 46 }}>Meta Design</Text>
        <Text style={{ color: '#fff', fontSize: 17, opacity: 0.9, marginBottom: 24 }}>
          Organize seus conteúdos, cumpra o planner e veja cada job te levando até a sua meta.
        </Text>
        {err ? <Text style={{ color: '#fff', backgroundColor: 'rgba(0,0,0,.25)', padding: 10, borderRadius: 10 }}>{err}</Text> : null}
        <View style={{ backgroundColor: '#fff', borderRadius: 12 }}>
          <Button label={busy ? 'Entrando…' : 'Entrar com Google'} onPress={login} ghost loading={busy} />
        </View>
        <Text style={{ color: '#fff', opacity: 0.8, fontSize: 13, textAlign: 'center' }}>
          Seus dados ficam salvos na sua conta e sincronizam entre aparelhos.
        </Text>
      </View>
    </SafeAreaView>
  );
}
