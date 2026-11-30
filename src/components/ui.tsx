import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  useColorScheme,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Area, AREA_KEYS, AREAS } from '../lib/constants';
import { useData } from '../lib/data';

export function useTheme() {
  const dark = useColorScheme() === 'dark';
  const { profile } = useData();
  return {
    dark,
    accent: profile?.color ?? '#FF4D2E',
    bg: dark ? '#121212' : '#F4F2EE',
    card: dark ? '#1C1C1C' : '#FFFFFF',
    ink: dark ? '#F1EFE9' : '#151515',
    muted: dark ? '#A19D95' : '#6B6862',
    line: dark ? '#2C2C2C' : '#E3E0D9',
  };
}

export function Screen({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  const t = useTheme();
  const { error } = useData();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, width: '100%', maxWidth: 760, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        {title ? <Text style={[s.h1, { color: t.ink }]}>{title}</Text> : null}
        {subtitle ? <Text style={{ color: t.muted, marginBottom: 16 }}>{subtitle}</Text> : null}
        {error ? (
          <View style={[s.error]}>
            <Text style={{ color: '#fff' }}>{error}</Text>
          </View>
        ) : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, { backgroundColor: t.card, borderColor: t.line }, style]}>{children}</View>;
}

export function H2({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text style={[s.h2, { color: t.ink }]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  const t = useTheme();
  return <Text style={[{ color: t.muted, fontSize: 14 }, style]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  ghost,
  loading,
  danger,
}: {
  label: string;
  onPress: () => void;
  ghost?: boolean;
  loading?: boolean;
  danger?: boolean;
}) {
  const t = useTheme();
  const bg = ghost ? 'transparent' : danger ? '#C92A2A' : t.accent;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, borderColor: ghost ? t.line : bg, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={ghost ? t.ink : '#fff'} />
      ) : (
        <Text style={{ color: ghost ? t.ink : '#fff', fontWeight: '600', fontSize: 15 }}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  const t = useTheme();
  return (
    <TextInput
      placeholderTextColor={t.muted}
      {...props}
      style={[s.input, { borderColor: t.line, color: t.ink, backgroundColor: t.bg }, props.style]}
    />
  );
}

export function Bar({ ratio, color }: { ratio: number; color?: string }) {
  const t = useTheme();
  return (
    <View style={[s.bar, { backgroundColor: t.line }]}>
      <View style={{ width: `${Math.min(100, Math.max(0, ratio * 100))}%`, height: '100%', backgroundColor: color ?? t.accent, borderRadius: 99 }} />
    </View>
  );
}

export function Tag({ area, short }: { area: Area; short?: boolean }) {
  return (
    <View style={[s.tag, { backgroundColor: AREAS[area].color }]}>
      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>{short ? AREAS[area].short : AREAS[area].name}</Text>
    </View>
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
    <View style={[s.row, { borderBottomColor: t.line }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        onPress={onToggle}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}
      >
        <View style={[s.box, { borderColor: done ? t.accent : t.muted, backgroundColor: done ? t.accent : 'transparent' }]}>
          {done ? <Text style={{ color: '#fff', fontWeight: '800' }}>✓</Text> : null}
        </View>
        <Text style={{ flex: 1, color: done ? t.muted : t.ink, textDecorationLine: done ? 'line-through' : 'none' }}>{label}</Text>
      </Pressable>
      <Tag area={area} short />
      {onRemove ? (
        <Pressable accessibilityLabel="Remover" onPress={onRemove} hitSlop={10} style={{ padding: 6 }}>
          <Text style={{ color: t.muted, fontSize: 20 }}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function AreaPicker({ value, onChange }: { value: Area; onChange: (a: Area) => void }) {
  return (
    <Segmented
      value={value}
      onChange={(v) => onChange(v as Area)}
      options={AREA_KEYS.map((a) => ({ value: a, label: AREAS[a].name }))}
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
  options: { value: string; label: string }[];
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[s.chip, { borderColor: on ? t.ink : t.line, backgroundColor: on ? t.ink : 'transparent' }]}
          >
            <Text style={{ color: on ? t.bg : t.ink, fontSize: 14, fontWeight: '500' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 30, fontWeight: '800', marginBottom: 4 },
  h2: { fontSize: 20, fontWeight: '700', marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 14 },
  btn: { minHeight: 46, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 46, fontSize: 16 },
  bar: { height: 10, borderRadius: 99, overflow: 'hidden' },
  tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 4 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 8, minHeight: 40, justifyContent: 'center' },
  error: { backgroundColor: '#C92A2A', padding: 12, borderRadius: 12, marginBottom: 12 },
});
