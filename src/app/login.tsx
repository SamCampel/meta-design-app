import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithGoogle } from '../lib/auth';

const ACCENT = '#FF4D2E';
const INK = '#141414';
const PAPER = '#F4F2EE';

const FEATURES = [
  { n: '01', t: 'Planner do dia e da semana', d: 'Checklist, hábitos e revisão de domingo.' },
  { n: '02', t: 'Meta em reais com prazo', d: 'Cada job registrado enche a barra.' },
  { n: '03', t: 'Ideias para postar', d: 'Instagram e TikTok, prontas para o planner.' },
];

/** Cartaz decorativo: composição geométrica + anel de meta. */
function Poster({ size }: { size: number }) {
  const ring = size * 0.46;
  return (
    <View style={{ width: size, height: size * 1.18, backgroundColor: ACCENT, borderRadius: 28, overflow: 'hidden' }}>
      {/* formas */}
      <View style={{ position: 'absolute', width: size * 0.9, height: size * 0.9, borderRadius: size, backgroundColor: '#FF7A5C', top: -size * 0.32, right: -size * 0.34 }} />
      <View style={{ position: 'absolute', width: size * 0.5, height: size * 0.5, backgroundColor: INK, bottom: -size * 0.12, left: -size * 0.1, transform: [{ rotate: '18deg' }] }} />
      <View style={{ position: 'absolute', width: size * 0.22, height: size * 0.22, borderRadius: size, backgroundColor: PAPER, bottom: size * 0.2, right: size * 0.12 }} />
      <View style={{ position: 'absolute', height: 6, width: size * 0.42, backgroundColor: INK, top: size * 0.2, left: size * 0.08 }} />
      <View style={{ position: 'absolute', height: 6, width: size * 0.26, backgroundColor: INK, top: size * 0.25, left: size * 0.08 }} />

      {/* anel da meta */}
      <View style={{ position: 'absolute', top: size * 0.34, left: size * 0.08, width: ring, height: ring, borderRadius: ring, borderWidth: ring * 0.11, borderColor: 'rgba(255,255,255,.35)', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', top: -ring * 0.11, left: -ring * 0.11, width: ring, height: ring, borderRadius: ring, borderWidth: ring * 0.11, borderColor: 'transparent', borderTopColor: '#fff', borderRightColor: '#fff', transform: [{ rotate: '-20deg' }] }} />
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: ring * 0.2 }}>68%</Text>
        <Text style={{ color: '#fff', opacity: 0.9, fontSize: Math.max(11, ring * 0.075) }}>da meta</Text>
      </View>

      {/* etiqueta */}
      <View style={{ position: 'absolute', bottom: size * 0.07, right: size * 0.06, backgroundColor: PAPER, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 }}>
        <Text style={{ color: INK, fontWeight: '800', fontSize: 15 }}>R$ 3.400</Text>
        <Text style={{ color: '#6B6862', fontSize: 12 }}>de R$ 5.000 · faltam 41 dias</Text>
      </View>
    </View>
  );
}

export default function Login() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function login() {
    setBusy(true);
    setErr(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Não foi possível entrar. Tente de novo.');
    } finally {
      setBusy(false);
    }
  }

  const cta = (
    <View>
      {err ? <Text style={s.err}>{err}</Text> : null}

      <Pressable
        accessibilityRole="button"
        onPress={login}
        disabled={busy}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          s.cta,
          (hovered || pressed) && { backgroundColor: '#2A2A2A' },
          busy && { opacity: 0.7 },
        ]}
      >
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <View style={s.gBadge}>
              <Text style={{ color: INK, fontWeight: '800', fontSize: 15 }}>G</Text>
            </View>
            <Text style={s.ctaTxt}>Continuar com Google</Text>
          </>
        )}
      </Pressable>
      <Text style={s.fine}>Grátis. Seus dados ficam na sua conta e sincronizam entre aparelhos.</Text>
    </View>
  );

  const posterSize = wide ? Math.min(460, width * 0.36) : Math.min(340, width - 40);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PAPER }}>
      <ScrollView contentContainerStyle={[s.page, wide && s.pageWide]}>
        <View style={[s.copy, wide && { flex: 1, maxWidth: 520 }]}>
          <View style={s.brand}>
            <View style={s.dot} />
            <Text style={s.brandTxt}>Meta Design</Text>
          </View>

          <Text style={[s.title, { fontSize: wide ? 58 : 42, lineHeight: wide ? 60 : 44 }]}>
            Cada post, cada job, <Text style={{ color: ACCENT }}>mais perto</Text> da sua meta.
          </Text>
          <Text style={s.lead}>
            O planner de quem vive de design: organize o conteúdo do Instagram e do TikTok, cumpra o dia e veja o dinheiro chegando até o
            valor que você escolheu.
          </Text>

          {!wide ? cta : null}

          {!wide ? (
            <View style={{ alignItems: 'center', marginVertical: 28 }}>
              <Poster size={posterSize} />
            </View>
          ) : null}

          <View style={{ gap: 14, marginTop: wide ? 28 : 0 }}>
            {FEATURES.map((f) => (
              <View key={f.n} style={s.feature}>
                <Text style={s.featureN}>{f.n}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.featureT}>{f.t}</Text>
                  <Text style={s.featureD}>{f.d}</Text>
                </View>
              </View>
            ))}
          </View>

          {wide ? cta : null}
        </View>

        {wide ? (
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Poster size={posterSize} />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { padding: 24, paddingTop: 28, paddingBottom: 48, width: '100%', maxWidth: 1180, alignSelf: 'center' },
  pageWide: { flexDirection: 'row', alignItems: 'center', gap: 64, paddingHorizontal: 48, minHeight: '100%' },
  copy: {},
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 28 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: ACCENT },
  brandTxt: { color: INK, fontWeight: '800', fontSize: 17 },
  title: { color: INK, fontWeight: '800', letterSpacing: -1 },
  lead: { color: '#55524C', fontSize: 17, lineHeight: 26, marginTop: 16, maxWidth: 480 },
  feature: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  featureN: { color: ACCENT, fontWeight: '800', fontSize: 15, width: 26, paddingTop: 1 },
  featureT: { color: INK, fontWeight: '700', fontSize: 16 },
  featureD: { color: '#6B6862', fontSize: 14, marginTop: 2 },
  cta: { marginTop: 32, minHeight: 56, borderRadius: 14, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 20 },
  gBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  ctaTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  fine: { color: '#8A867E', fontSize: 13, marginTop: 12, textAlign: 'center' },
  err: { marginTop: 20, color: '#fff', backgroundColor: '#C92A2A', padding: 12, borderRadius: 10 },
});
