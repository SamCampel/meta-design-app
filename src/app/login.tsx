import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Image,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { F } from '../components/ui';
import { LoginProvider, signIn } from '../lib/auth';
import { BRAND, BRAND_SOFT } from '../lib/constants';

const LOGO = require('../../assets/brand/logo-badge.png');

const ACCENT = BRAND;
const INK = '#111111';
const PAPER = '#EDEDE8';
const AUTOPLAY_MS = 6000;

type Variant = 'meta' | 'pros' | 'rotina';

type Slide = {
  key: string;
  tag: string;
  /** antes do destaque, destaque, depois do destaque */
  title: [string, string, string];
  lead: string;
  features: { t: string; d: string }[];
  poster: Variant;
};

const SLIDES: Slide[] = [
  {
    key: 'design',
    tag: 'Para designers',
    title: ['cada post, cada job, ', 'mais perto', ' da sua meta.'],
    lead: 'Organize o conteúdo do Instagram e do TikTok, cumpra o dia e veja o dinheiro chegando até o valor que você escolheu.',
    features: [
      { t: 'Planner do dia e da semana', d: 'Checklist, hábitos e revisão de domingo.' },
      { t: 'Ideias para postar', d: 'Instagram e TikTok, prontas para o planner.' },
      { t: 'Meta em reais com prazo', d: 'Cada job registrado enche a barra.' },
    ],
    poster: 'meta',
  },
  {
    key: 'outro',
    tag: 'Para qualquer profissional',
    title: ['não é designer? ', 'sua meta', ' também cabe aqui.'],
    lead: 'Fotografia, aulas, código, consultoria: escolha "outra área" no cadastro e o app ajusta as áreas, os hábitos e as ideias ao seu trabalho.',
    features: [
      { t: 'A mesma meta financeira', d: 'Registre cada serviço e veja quanto falta.' },
      { t: 'Ideias para achar clientes', d: 'Bastidores, autoridade, prova social e prospecção.' },
      { t: 'Áreas do seu jeito', d: 'Divulgação, entregas, clientes e estudo.' },
    ],
    poster: 'pros',
  },
  {
    key: 'rotina',
    tag: 'Constância',
    title: ['um pouco todo dia, ', 'sem perder', ' o ritmo.'],
    lead: 'Hábitos diários, a sequência de dias cumpridos e uma revisão rápida no domingo para ajustar a semana seguinte.',
    features: [
      { t: 'Sequência de dias', d: 'Veja quantos dias seguidos você manteve o ritmo.' },
      { t: 'Revisão de domingo', d: 'Feche a semana e defina o foco da próxima.' },
      { t: 'No celular e no navegador', d: 'Seus dados sincronizam entre os aparelhos.' },
    ],
    poster: 'rotina',
  },
];

/** Cartaz decorativo de cada slide, desenhado só com Views. */
function Poster({ size, ratio, variant }: { size: number; ratio: number; variant: Variant }) {
  const ring = size * 0.46;
  return (
    <View style={{ width: size, height: size * ratio, backgroundColor: ACCENT, borderRadius: 28, overflow: 'hidden' }}>
      {/* formas de fundo, comuns a todos */}
      <View style={{ position: 'absolute', width: size * 0.9, height: size * 0.9, borderRadius: size, backgroundColor: BRAND_SOFT, top: -size * 0.32, right: -size * 0.34 }} />
      <View style={{ position: 'absolute', width: size * 0.5, height: size * 0.5, backgroundColor: INK, bottom: -size * 0.12, left: -size * 0.1, transform: [{ rotate: '18deg' }] }} />

      {variant === 'meta' ? (
        <>
          <View style={{ position: 'absolute', width: size * 0.22, height: size * 0.22, borderRadius: size, backgroundColor: PAPER, bottom: size * 0.2, right: size * 0.12 }} />
          <View style={{ position: 'absolute', height: 6, width: size * 0.42, backgroundColor: INK, top: size * 0.2, left: size * 0.08 }} />
          <View style={{ position: 'absolute', height: 6, width: size * 0.26, backgroundColor: INK, top: size * 0.25, left: size * 0.08 }} />
          <View style={{ position: 'absolute', top: size * 0.34, left: size * 0.08, width: ring, height: ring, borderRadius: ring, borderWidth: ring * 0.11, borderColor: 'rgba(17,17,17,.12)', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', top: -ring * 0.11, left: -ring * 0.11, width: ring, height: ring, borderRadius: ring, borderWidth: ring * 0.11, borderColor: 'transparent', borderTopColor: INK, borderRightColor: INK, transform: [{ rotate: '-20deg' }] }} />
            <Text style={[F.light, { color: INK, fontSize: ring * 0.22, letterSpacing: -1 }]}>68%</Text>
            <Text style={[F.medium, { color: INK, fontSize: Math.max(11, ring * 0.075) }]}>da meta</Text>
          </View>
          <Label title="R$ 3.400" sub="de R$ 5.000 · faltam 41 dias" size={size} />
        </>
      ) : null}

      {variant === 'pros' ? (
        <>
          <View style={{ position: 'absolute', top: size * 0.1, left: size * 0.08, right: size * 0.08, gap: size * 0.03, alignItems: 'flex-start' }}>
            {['fotografia', 'aulas', 'código', 'consultoria'].map((p, i) => (
              <View
                key={p}
                style={{
                  backgroundColor: i % 2 ? PAPER : INK,
                  paddingHorizontal: size * 0.05,
                  paddingVertical: size * 0.022,
                  borderRadius: 99,
                  marginLeft: [0, 0.18, 0.06, 0.22, 0.1][i] * size,
                  transform: [{ rotate: `${[-4, 3, -2, 4, -3][i]}deg` }],
                }}
              >
                <Text style={[F.semibold, { color: i % 2 ? INK : ACCENT, fontSize: Math.max(13, size * 0.05) }]}>{p}</Text>
              </View>
            ))}
          </View>
          <Label title="R$ 7.800" sub="de R$ 10.000 · 4 serviços no mês" size={size} />
        </>
      ) : null}

      {variant === 'rotina' ? (
        <>
          <View style={{ position: 'absolute', top: size * 0.1, left: size * 0.08 }}>
            <Text style={[F.light, { color: INK, fontSize: size * 0.26, lineHeight: size * 0.28, letterSpacing: -2 }]}>12</Text>
            <Text style={[F.medium, { color: INK, fontSize: Math.max(12, size * 0.05) }]}>dias seguidos</Text>
          </View>
          <View style={{ position: 'absolute', top: size * 0.5, left: size * 0.08, right: size * 0.08, flexDirection: 'row', justifyContent: 'space-between' }}>
            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <View
                  style={{
                    width: size * 0.1,
                    height: size * 0.1,
                    borderRadius: size * 0.03,
                    backgroundColor: i < 5 ? INK : i === 5 ? 'rgba(17,17,17,.35)' : 'rgba(17,17,17,.1)',
                  }}
                />
                <Text style={[F.semibold, { color: INK, fontSize: Math.max(10, size * 0.035) }]}>{d}</Text>
              </View>
            ))}
          </View>
          <Label title="Revisão de domingo" sub="foco da semana: 2 propostas" size={size} />
        </>
      ) : null}
    </View>
  );
}

function Label({ title, sub, size }: { title: string; sub: string; size: number }) {
  return (
    <View style={{ position: 'absolute', bottom: size * 0.07, right: size * 0.06, backgroundColor: PAPER, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 }}>
      <Text style={[F.bold, { color: INK, fontSize: 15 }]}>{title}</Text>
      <Text style={[F.regular, { color: '#6B6B66', fontSize: 12 }]}>{sub}</Text>
    </View>
  );
}

function SlideCopy({ slide, wide, poster }: { slide: Slide; wide: boolean; poster?: ReactNode }) {
  return (
    <View>
      <Text style={s.tag}>{slide.tag}</Text>
      <Text style={[s.title, { fontSize: wide ? 56 : 38, lineHeight: wide ? 62 : 44 }]}>
        {slide.title[0]}
        <Text style={{ backgroundColor: ACCENT }}>{slide.title[1]}</Text>
        {slide.title[2]}
      </Text>
      <Text style={s.lead}>{slide.lead}</Text>

      {poster ? <View style={{ alignItems: 'center', marginTop: 24 }}>{poster}</View> : null}

      <View style={{ gap: 14, marginTop: 24 }}>
        {slide.features.map((f, i) => (
          <View key={f.t} style={s.feature}>
            <Text style={s.featureN}>{String(i + 1).padStart(2, '0')}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.featureT}>{f.t}</Text>
              <Text style={s.featureD}>{f.d}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function Login() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [busy, setBusy] = useState<LoginProvider | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // carrossel
  const scroller = useRef<ScrollViewInstance>(null);
  const [slideW, setSlideW] = useState(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // cópia do índice para o timer e o onLayout lerem sem recriar o intervalo
  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  function goTo(i: number) {
    const next = (i + SLIDES.length) % SLIDES.length;
    setIndex(next);
    scroller.current?.scrollTo({ x: next * slideW, animated: true });
  }

  // avança sozinho até a pessoa mexer no carrossel; respeita "reduzir movimento"
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (on) setPaused(true);
    });
  }, []);

  useEffect(() => {
    if (paused || !slideW || busy) return;
    const id = setInterval(() => {
      const next = (indexRef.current + 1) % SLIDES.length;
      setIndex(next);
      scroller.current?.scrollTo({ x: next * slideW, animated: true });
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, slideW, busy]);

  function onLayout(e: LayoutChangeEvent) {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w === slideW) return;
    setSlideW(w);
    // mantém o slide atual no lugar quando a janela muda de tamanho
    requestAnimationFrame(() => scroller.current?.scrollTo({ x: indexRef.current * w, animated: false }));
  }

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!slideW) return;
    const i = Math.round(e.nativeEvent.contentOffset.x / slideW);
    if (i !== indexRef.current && i >= 0 && i < SLIDES.length) setIndex(i);
  }

  function userGoTo(i: number) {
    setPaused(true);
    goTo(i);
  }

  async function login(provider: LoginProvider) {
    setBusy(provider);
    setErr(null);
    try {
      await signIn(provider);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Não foi possível entrar. Tente de novo.');
    } finally {
      setBusy(null);
    }
  }

  const posterSize = wide ? Math.min(460, width * 0.36) : Math.min(320, width - 48);
  const posterRatio = wide ? 1.18 : 1.05;

  const carousel = (
    <View onLayout={onLayout} style={{ width: '100%' }}>
      {slideW ? (
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
          onScrollBeginDrag={() => setPaused(true)}
          accessibilityRole="adjustable"
          accessibilityLabel={`Apresentação, ${index + 1} de ${SLIDES.length}: ${SLIDES[index].tag}`}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(ev) => userGoTo(index + (ev.nativeEvent.actionName === 'increment' ? 1 : -1))}
        >
          {SLIDES.map((sl) => (
            <View key={sl.key} style={{ width: slideW }}>
              <SlideCopy
                slide={sl}
                wide={wide}
                poster={wide ? undefined : <Poster size={posterSize} ratio={posterRatio} variant={sl.poster} />}
              />
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );

  const nav = (
    <View style={s.nav}>
      <View style={s.dots}>
        {SLIDES.map((sl, i) => (
          <Pressable
            key={sl.key}
            onPress={() => userGoTo(i)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Ver slide ${i + 1}: ${sl.tag}`}
            accessibilityState={{ selected: i === index }}
            style={[s.dot, i === index && s.dotOn]}
          />
        ))}
      </View>
      {wide ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Arrow dir={-1} onPress={() => userGoTo(index - 1)} />
          <Arrow dir={1} onPress={() => userGoTo(index + 1)} />
        </View>
      ) : null}
    </View>
  );

  const cta = (
    <View>
      {err ? <Text style={s.err}>{err}</Text> : null}
      <Pressable
        accessibilityRole="button"
        onPress={() => login('google')}
        disabled={!!busy}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          s.cta,
          (hovered || pressed) && { backgroundColor: '#2A2A2A', transform: [{ scale: 0.99 }] },
          !!busy && { opacity: 0.7 },
        ]}
      >
        {busy === 'google' ? (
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

  const brand = (
    <View style={s.brand}>
      <Image source={LOGO} style={s.logo} accessibilityIgnoresInvertColors />
      <Text style={s.brandTxt}>Meta Design</Text>
    </View>
  );

  if (wide) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: PAPER }}>
        {/* a tela de entrada é sempre clara */}
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={[s.page, s.pageWide]}>
          <View style={{ flex: 1, maxWidth: 520 }}>
            {brand}
            {carousel}
            {nav}
            {cta}
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Poster size={posterSize} ratio={posterRatio} variant={SLIDES[index].poster} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PAPER }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.page}>
        {brand}
        {carousel}
      </ScrollView>
      {/* rodapé fixo: o botão de entrar fica sempre à vista no celular */}
      <View style={s.footer}>
        {nav}
        {cta}
      </View>
    </SafeAreaView>
  );
}

function Arrow({ dir, onPress }: { dir: 1 | -1; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dir > 0 ? 'Próximo slide' : 'Slide anterior'}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [s.arrow, (hovered || pressed) && { backgroundColor: INK }]}
    >
      {({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => (
        <Text style={[F.semibold, { fontSize: 20, lineHeight: 22, color: hovered || pressed ? '#fff' : INK }]}>{dir > 0 ? '→' : '←'}</Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: 24, paddingTop: 28, paddingBottom: 24, width: '100%', maxWidth: 1180, alignSelf: 'center' },
  pageWide: { flexDirection: 'row', alignItems: 'center', gap: 64, paddingHorizontal: 48, paddingBottom: 48, minHeight: '100%' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 28 },
  logo: { width: 36, height: 36 },
  brandTxt: { ...F.heavy, color: INK, fontSize: 19, letterSpacing: -0.5 },
  tag: { ...F.semibold, alignSelf: 'flex-start', color: INK, fontSize: 13, borderWidth: 1.5, borderColor: INK, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 16, overflow: 'hidden' },
  title: { ...F.regular, color: INK, letterSpacing: -1.6 },
  lead: { ...F.regular, color: '#55554F', fontSize: 17, lineHeight: 26, marginTop: 16, maxWidth: 480 },
  feature: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  featureN: { ...F.semibold, color: INK, backgroundColor: ACCENT, fontSize: 12, width: 30, height: 30, lineHeight: 30, borderRadius: 15, overflow: 'hidden', textAlign: 'center' },
  featureT: { ...F.semibold, color: INK, fontSize: 16 },
  featureD: { ...F.regular, color: '#6B6B66', fontSize: 14, marginTop: 2 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24 },
  dots: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(17,17,17,.2)' },
  dotOn: { width: 26, backgroundColor: INK },
  arrow: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 24, paddingBottom: 16, backgroundColor: PAPER, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(17,17,17,.12)', width: '100%', maxWidth: 1180, alignSelf: 'center' },
  cta: { marginTop: 20, minHeight: 56, borderRadius: 99, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 20 },
  gBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  ctaTxt: { ...F.semibold, color: '#fff', fontSize: 16 },
  fine: { ...F.regular, color: '#8A8A84', fontSize: 13, marginTop: 10, textAlign: 'center' },
  err: { ...F.medium, marginTop: 16, color: '#fff', backgroundColor: '#E03131', padding: 12, borderRadius: 14 },
});
