import { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  ColorValue,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Area, AREA_KEYS, areasFor, BRAND } from '../lib/constants';
import { useData } from '../lib/data';
import { usePrefs } from '../lib/prefs';

/* ───────────── tokens ───────────── */

/** Famílias da Manrope (carregadas em app/_layout). No nativo, peso = família. */
export const F = {
  light: { fontFamily: 'Manrope_300Light' },
  regular: { fontFamily: 'Manrope_400Regular' },
  medium: { fontFamily: 'Manrope_500Medium' },
  semibold: { fontFamily: 'Manrope_600SemiBold' },
  bold: { fontFamily: 'Manrope_700Bold' },
  heavy: { fontFamily: 'Manrope_800ExtraBold' },
} satisfies Record<string, TextStyle>;

/** Texto legível sobre uma cor: preto em cores claras, branco nas escuras. */
export function textOn(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.4 ? '#111111' : '#FFFFFF';
}

export function useTheme() {
  const { dark } = usePrefs();
  const { profile } = useData();
  const accent = profile?.color ?? BRAND;
  return {
    dark,
    accent,
    onAccent: textOn(accent),
    bg: dark ? '#0C0C0C' : '#EDEDE8',
    card: dark ? '#171717' : '#FFFFFF',
    soft: dark ? '#222222' : '#F3F3EF',
    ink: dark ? '#F2F2EE' : '#111111',
    onInk: dark ? '#111111' : '#FFFFFF',
    muted: dark ? '#8F8F88' : '#8A8A84',
    line: dark ? '#262626' : '#E7E7E1',
    shadow: dark ? '0px 1px 0px rgba(255,255,255,0.04)' : '0px 12px 32px rgba(20,20,10,0.06)',
    danger: '#E03131',
  };
}
export type Theme = ReturnType<typeof useTheme>;

/** Nomes e cores das áreas conforme a profissão do perfil. */
export function useAreas() {
  const { profile } = useData();
  return areasFor(profile?.profession);
}

/* ───────────── tipografia ───────────── */

/** Text com a fonte do app e a cor de tinta por padrão. */
export function Txt({ style, ...p }: TextProps) {
  const t = useTheme();
  return <Text {...p} style={[F.regular, { color: t.ink, fontSize: 15 }, style]} />;
}

export function H1({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text style={[F.regular, s.h1, { color: t.ink }]}>{children}</Text>;
}

export function H2({ children, style }: { children: ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[F.medium, s.h2, { color: t.ink }, style]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[F.regular, { color: t.muted, fontSize: 13, lineHeight: 19 }, style]}>{children}</Text>;
}

/** Número grande, leve, como os da referência. */
export function Big({ children, style }: { children: ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[F.light, { color: t.ink, fontSize: 44, letterSpacing: -1.5, lineHeight: 50 }, style]}>{children}</Text>;
}

/* ───────────── estrutura ───────────── */

/** Brilho verde suave atrás do topo da tela. */
export function Glow({ color, style }: { color: string; style?: ViewStyle }) {
  return (
    <View
      pointerEvents="none"
      style={[
        { position: 'absolute', width: 160, height: 160, borderRadius: 160, backgroundColor: color, opacity: 0.35, boxShadow: `0px 0px 120px 90px ${color}` },
        style,
      ]}
    />
  );
}

export function Screen({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  const t = useTheme();
  const { error } = useData();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Glow color={t.accent} style={{ top: -110, right: -40, opacity: t.dark ? 0.12 : 0.28 }} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 48, width: '100%', maxWidth: 760, alignSelf: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        {title ? <H1>{title}</H1> : null}
        {subtitle ? <Muted style={{ fontSize: 14, marginBottom: 20, maxWidth: 420 }}>{subtitle}</Muted> : title ? <View style={{ height: 16 }} /> : null}
        {error ? (
          <View style={[s.error, { backgroundColor: t.danger }]}>
            <Txt style={{ color: '#fff' }}>{error}</Txt>
          </View>
        ) : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style, dark }: { children: ReactNode; style?: ViewStyle; dark?: boolean }) {
  const t = useTheme();
  return (
    <View style={[s.card, { backgroundColor: dark ? (t.dark ? '#000' : '#111') : t.card, boxShadow: t.shadow }, style]}>{children}</View>
  );
}

/** Cabeçalho de seção: título à esquerda, info à direita. */
export function SectionHead({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12, gap: 8 }}>
      <H2 style={{ marginBottom: 0, flexShrink: 1 }}>{title}</H2>
      {typeof right === 'string' ? <Muted>{right}</Muted> : right}
    </View>
  );
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: 1, backgroundColor: t.line, marginVertical: 14 }} />;
}

export function Empty({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.soft, borderRadius: 16, padding: 16, marginBottom: 4 }}>
      <Muted style={{ textAlign: 'center' }}>{children}</Muted>
    </View>
  );
}

/* ───────────── controles ───────────── */

export function Button({
  label,
  onPress,
  ghost,
  accent,
  loading,
  danger,
  small,
}: {
  label: string;
  onPress: () => void;
  /** fundo suave, sem destaque */
  ghost?: boolean;
  /** cor de destaque (ação principal da tela) */
  accent?: boolean;
  loading?: boolean;
  danger?: boolean;
  small?: boolean;
}) {
  const t = useTheme();
  const bg = danger ? t.danger : ghost ? t.soft : accent ? t.accent : t.ink;
  const fg = danger ? '#fff' : ghost ? t.ink : accent ? t.onAccent : t.onInk;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        s.btn,
        small && { minHeight: 38, paddingHorizontal: 16 },
        { backgroundColor: bg, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[F.semibold, { color: fg, fontSize: small ? 13 : 15 }]}>{label}</Text>}
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  const t = useTheme();
  return (
    <TextInput
      placeholderTextColor={t.muted}
      {...props}
      style={[F.regular, s.input, { color: t.ink, backgroundColor: t.soft }, props.style]}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
      {children}
    </View>
  );
}

/** Formulário recolhido atrás de um "+ adicionar", para os cards respirarem. */
export function AddForm({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={({ pressed }) => [s.add, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}>
        <View style={[s.plus, { backgroundColor: t.accent }]}>
          <Text style={[F.bold, { color: t.onAccent, fontSize: 15, lineHeight: 17 }]}>+</Text>
        </View>
        <Text style={[F.medium, { color: t.muted, fontSize: 14 }]}>{label}</Text>
      </Pressable>
    );
  return (
    <View style={{ gap: 10, marginTop: 14, padding: 14, borderRadius: 20, backgroundColor: t.soft }}>
      {children(() => setOpen(false))}
      <Pressable onPress={() => setOpen(false)} style={{ alignSelf: 'center', padding: 4 }}>
        <Muted>cancelar</Muted>
      </Pressable>
    </View>
  );
}

export function Bar({ ratio, color, track, height = 10 }: { ratio: number; color?: string; track?: string; height?: number }) {
  const t = useTheme();
  return (
    <View style={{ height, borderRadius: 99, overflow: 'hidden', backgroundColor: track ?? t.soft }}>
      <View style={{ width: `${Math.min(100, Math.max(0, ratio * 100))}%`, height: '100%', backgroundColor: color ?? t.accent, borderRadius: 99 }} />
    </View>
  );
}

/** Etiqueta de área: bolinha colorida + nome, como as legendas da referência. */
export function Tag({ area, short }: { area: Area; short?: boolean }) {
  const t = useTheme();
  const areas = useAreas();
  return (
    <View style={[s.tag, { backgroundColor: t.soft }]}>
      <View style={{ width: 7, height: 7, borderRadius: 7, backgroundColor: areas[area].color }} />
      <Text style={[F.medium, { color: t.ink, fontSize: 11 }]}>{short ? areas[area].short : areas[area].name}</Text>
    </View>
  );
}

export function RemoveBtn({ onPress }: { onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityLabel="Remover" onPress={onPress} hitSlop={10} style={[s.remove, { backgroundColor: t.soft }]}>
      <Text style={[F.medium, { color: t.muted, fontSize: 15, lineHeight: 17 }]}>×</Text>
    </Pressable>
  );
}

export function CheckRow({
  label,
  done,
  area,
  onToggle,
  onRemove,
}: {
  label: string;
  done: boolean;
  area: Area;
  onToggle: () => void;
  onRemove?: () => void;
}) {
  const t = useTheme();
  return (
    <View style={s.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        onPress={onToggle}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}
      >
        <View style={[s.box, { borderColor: done ? t.accent : t.line, backgroundColor: done ? t.accent : 'transparent' }]}>
          {done ? <Text style={[F.heavy, { color: t.onAccent, fontSize: 12 }]}>✓</Text> : null}
        </View>
        <Text style={[F.medium, { flex: 1, fontSize: 15, color: done ? t.muted : t.ink, textDecorationLine: done ? 'line-through' : 'none' }]}>{label}</Text>
      </Pressable>
      <Tag area={area} short />
      {onRemove ? <RemoveBtn onPress={onRemove} /> : null}
    </View>
  );
}

export function AreaPicker({ value, onChange }: { value: Area; onChange: (a: Area) => void }) {
  const areas = useAreas();
  return (
    <Segmented
      value={value}
      onChange={(v) => onChange(v as Area)}
      options={AREA_KEYS.map((a) => ({ value: a, label: areas[a].name, dot: areas[a].color }))}
    />
  );
}

export function Segmented({
  value,
  onChange,
  options,
}: {
  value: string | null;
  onChange: (v: string) => void;
  options: { value: string; label: string; dot?: string }[];
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[s.chip, { backgroundColor: on ? t.ink : t.soft }]}
          >
            {o.dot ? <View style={{ width: 7, height: 7, borderRadius: 7, backgroundColor: o.dot }} /> : null}
            <Text style={[F.medium, { color: on ? t.onInk : t.ink, fontSize: 13 }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Foto de perfil, ou a inicial do nome sobre a cor de destaque. */
export function Avatar({ size = 52 }: { size?: number }) {
  const t = useTheme();
  const { profile, avatarUrl } = useData();
  const [broken, setBroken] = useState<string | null>(null);
  const box = { width: size, height: size, borderRadius: size };
  if (avatarUrl && broken !== avatarUrl)
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={[box, { backgroundColor: t.soft }]}
        accessibilityLabel="Foto de perfil"
        onError={() => setBroken(avatarUrl)}
      />
    );
  return (
    <View style={[box, { backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={[F.semibold, { color: t.onAccent, fontSize: size * 0.38 }]}>{(profile?.name ?? '?').charAt(0).toUpperCase()}</Text>
    </View>
  );
}

/** Botão redondo que alterna entre modo claro e escuro. */
export function ThemeToggle() {
  const t = useTheme();
  const { setThemeMode } = usePrefs();
  const next = t.dark ? 'light' : 'dark';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.dark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
      onPress={() => setThemeMode(next)}
      hitSlop={6}
      style={({ pressed }) => [s.toggle, { backgroundColor: t.card, boxShadow: t.shadow, opacity: pressed ? 0.7 : 1 }]}
    >
      {t.dark ? (
        // sol: miolo + raios
        <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
          {[0, 45, 90, 135].map((r) => (
            <View key={r} style={{ position: 'absolute', width: 2, height: 20, borderRadius: 2, backgroundColor: t.ink, transform: [{ rotate: `${r}deg` }] }} />
          ))}
          <View style={{ width: 12, height: 12, borderRadius: 12, backgroundColor: t.ink, borderWidth: 2, borderColor: t.card }} />
        </View>
      ) : (
        // lua: círculo cortado por outro da cor do fundo
        <View style={{ width: 16, height: 16, borderRadius: 16, backgroundColor: t.ink, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 14, height: 14, borderRadius: 14, backgroundColor: t.card, top: -4, right: -4 }} />
        </View>
      )}
    </Pressable>
  );
}

/* ───────────── ícones da tab bar (geométricos) ───────────── */

export type IconName = 'hoje' | 'semana' | 'financas' | 'ideias' | 'constancia' | 'perfil';

export function TabIcon({ name, color, focused }: { name: IconName; color: ColorValue; focused: boolean }) {
  const t = useTheme();
  const c = focused ? t.onAccent : color;
  let glyph: ReactNode;
  switch (name) {
    case 'hoje':
      glyph = <View style={{ width: 14, height: 14, borderRadius: 14, borderWidth: 2, borderColor: c, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 4, height: 4, borderRadius: 4, backgroundColor: c }} /></View>;
      break;
    case 'semana':
      glyph = (
        <View style={{ width: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 2 }}>
          {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: 7, height: 7, borderRadius: 2, backgroundColor: c }} />)}
        </View>
      );
      break;
    case 'financas':
      glyph = <View style={{ width: 18, height: 13, borderRadius: 3, borderWidth: 2, borderColor: c, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 4, height: 4, borderRadius: 4, backgroundColor: c }} /></View>;
      break;
    case 'ideias':
      glyph = <View style={{ width: 11, height: 11, backgroundColor: c, transform: [{ rotate: '45deg' }], borderRadius: 2 }} />;
      break;
    case 'constancia':
      glyph = (
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 14 }}>
          {[6, 10, 14].map((h) => <View key={h} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: c }} />)}
        </View>
      );
      break;
    case 'perfil':
      glyph = (
        <View style={{ alignItems: 'center', gap: 1 }}>
          <View style={{ width: 7, height: 7, borderRadius: 7, backgroundColor: c }} />
          <View style={{ width: 14, height: 6, borderTopLeftRadius: 7, borderTopRightRadius: 7, backgroundColor: c }} />
        </View>
      );
      break;
  }
  return (
    <View style={{ width: 44, height: 28, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.accent : 'transparent' }}>
      {glyph}
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 36, lineHeight: 40, letterSpacing: -1, textTransform: 'lowercase', marginBottom: 6 },
  h2: { fontSize: 20, lineHeight: 25, letterSpacing: -0.4, textTransform: 'lowercase', marginBottom: 12 },
  card: { borderRadius: 28, padding: 20, marginBottom: 14 },
  btn: { minHeight: 48, paddingHorizontal: 22, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  input: { borderRadius: 14, paddingHorizontal: 14, minHeight: 48, fontSize: 15 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  box: { width: 24, height: 24, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8, minHeight: 38 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 99, paddingHorizontal: 8, minHeight: 44 },
  plus: { width: 28, height: 28, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  remove: { width: 26, height: 26, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  error: { padding: 12, borderRadius: 14, marginBottom: 12 },
  toggle: { width: 40, height: 40, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
});
