import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { F } from '../components/ui';
import { signInWithGoogle } from '../lib/auth';
import { BRAND } from '../lib/constants';

const ACCENT = BRAND;
const INK = '#111111';
const PAPER = '#EDEDE8';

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
      <View style={{ position: 'absolute', width: size * 0.9, height: size * 0.9, borderRadius: size, backgroundColor: '#E4FA97', top: -size * 0.32, right: -size * 0.34 }} />
      <View style={{ position: 'absolute', width: size * 0.5, height: size * 0.5, backgroundColor: INK, bottom: -size * 0.12, left: -size * 0.1, transform: [{ rotate: '18deg' }] }} />
      <View style={{ position: 'absolute', width: size * 0.22, height: size * 0.22, borderRadius: size, backgroundColor: PAPER, bottom: size * 0.2, right: size * 0.12 }} />
      <View style={{ position: 'absolute', height: 6, width: size * 0.42, backgroundColor: INK, top: size * 0.2, left: size * 0.08 }} />
      <View style={{ position: 'absolute', height: 6, width: size * 0.26, backgroundColor: INK, top: size * 0.25, left: size * 0.08 }} />

      {/* anel da meta */}
      <View style={{ position: 'absolute', top: size * 0.34, left: size * 0.08, width: ring, height: ring, borderRadius: ring, borderWidth: ring * 0.11, borderColor: 'rgba(17,17,17,.12)', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', top: -ring * 0.11, left: -ring * 0.11, width: ring, height: ring, borderRadius: ring, borderWidth: ring * 0.11, borderColor: 'transparent', borderTopColor: INK, borderRightColor: INK, transform: [{ rotate: '-20deg' }] }} />
        <Text style={[F.light, { color: INK, fontSize: ring * 0.22, letterSpacing: -1 }]}>68%</Text>
        <Text style={[F.medium, { color: INK, fontSize: Math.max(11, ring * 0.075) }]}>da meta</Text>
      </View>

      {/* etiqueta */}
      <View style={{ position: 'absolute', bottom: size * 0.07, right: size * 0.06, backgroundColor: PAPER, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 }}>
        <Text style={[F.bold, { color: INK, fontSize: 15 }]}>R$ 3.400</Text>
        <Text style={[F.regular, { color: '#6B6B66', fontSize: 12 }]}>de R$ 5.000 · faltam 41 dias</Text>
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
          (hovered || pressed) && { backgroundColor: '#2A2A2A', transform: [{ scale: 0.99 }] },
          busy && { opacity: 0.7 },
        ]}
      >
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <View style={s.gBadge}>
              <Text style={[F.heavy, { color: INK, fontSize: 15 }]}>G</Text>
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

          <Text style={[s.title, { fontSize: wide ? 60 : 42, lineHeight: wide ? 66 : 48 }]}>
            cada post, cada job, <Text style={{ backgroundColor: ACCENT }}> mais perto </Text> da sua meta.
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
  dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: ACCENT, borderWidth: 4, borderColor: INK },
  brandTxt: { ...F.heavy, color: INK, fontSize: 19, letterSpacing: -0.5 },
  title: { ...F.regular, color: INK, letterSpacing: -1.6 },
  lead: { ...F.regular, color: '#55554F', fontSize: 17, lineHeight: 26, marginTop: 16, maxWidth: 480 },
  feature: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  featureN: { ...F.semibold, color: INK, backgroundColor: ACCENT, fontSize: 12, width: 30, height: 30, lineHeight: 30, borderRadius: 15, overflow: 'hidden', textAlign: 'center' },
  featureT: { ...F.semibold, color: INK, fontSize: 16 },
  featureD: { ...F.regular, color: '#6B6B66', fontSize: 14, marginTop: 2 },
  cta: { marginTop: 32, minHeight: 56, borderRadius: 99, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 20 },
  gBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  ctaTxt: { ...F.semibold, color: '#fff', fontSize: 16 },
  fine: { ...F.regular, color: '#8A8A84', fontSize: 13, marginTop: 12, textAlign: 'center' },
  err: { ...F.medium, marginTop: 20, color: '#fff', backgroundColor: '#E03131', padding: 12, borderRadius: 14 },
});
