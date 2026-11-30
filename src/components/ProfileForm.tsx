import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Input, Muted, Segmented, useTheme } from './ui';
import { APP_COLORS } from '../lib/constants';
import { MONTHS } from '../lib/dates';

/** Próximos 24 meses como opções (valor = 1º dia do mês). */
export function monthOptions() {
  const now = new Date();
  return Array.from({ length: 24 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    return { value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, label: `${MONTHS[d.getMonth()]}/${String(d.getFullYear()).slice(2)}` };
  });
}

export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: { name: string; color: string; goal: number; goal_month: string };
  submitLabel: string;
  onSubmit: (v: { name: string; color: string; goal: number; goal_month: string }) => Promise<void>;
}) {
  const t = useTheme();
  const [name, setName] = useState(initial.name);
  const [color, setColor] = useState(initial.color);
  const [goal, setGoal] = useState(String(initial.goal));
  const [month, setMonth] = useState(initial.goal_month);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const months = monthOptions();

  async function submit() {
    const g = Number(goal.replace(',', '.'));
    if (!name.trim()) return setErr('Escreva seu nome.');
    if (!(g > 0)) return setErr('A meta precisa ser maior que zero.');
    setErr('');
    setBusy(true);
    await onSubmit({ name: name.trim(), color, goal: g, goal_month: month });
    setBusy(false);
  }

  return (
    <View style={{ gap: 10 }}>
      <Muted>Seu nome</Muted>
      <Input value={name} onChangeText={setName} placeholder="Como quer ser chamado(a)?" maxLength={60} />
      <Muted style={{ marginTop: 8 }}>Cor do app</Muted>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {APP_COLORS.map((c) => (
          <Pressable
            key={c}
            accessibilityLabel={`Cor ${c}`}
            onPress={() => setColor(c)}
            style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c, borderWidth: 3, borderColor: c === color ? t.ink : 'transparent' }}
          />
        ))}
      </View>
      <Muted style={{ marginTop: 8 }}>Meta financeira (R$)</Muted>
      <Input value={goal} onChangeText={setGoal} keyboardType="numeric" />
      <Muted style={{ marginTop: 8 }}>Até qual mês?</Muted>
      <Segmented value={month} onChange={setMonth} options={months} />
      {err ? <Text style={{ color: '#C92A2A' }}>{err}</Text> : null}
      <View style={{ marginTop: 12 }}>
        <Button label={submitLabel} onPress={submit} loading={busy} />
      </View>
    </View>
  );
}

