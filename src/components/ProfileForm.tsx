import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, F, Field, Input, Segmented, textOn, useTheme } from './ui';
import { APP_COLORS, Profession, PROFESSIONS } from '../lib/constants';
import type { ProfileInput } from '../lib/data';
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
  initial: ProfileInput;
  submitLabel: string;
  onSubmit: (v: ProfileInput) => Promise<void>;
}) {
  const t = useTheme();
  const [name, setName] = useState(initial.name);
  const [color, setColor] = useState(initial.color);
  const [goal, setGoal] = useState(String(initial.goal));
  const [month, setMonth] = useState(initial.goal_month);
  const [profession, setProfession] = useState<Profession>(initial.profession);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const months = monthOptions();

  async function submit() {
    const g = Number(goal.replace(',', '.'));
    if (!name.trim()) return setErr('Escreva seu nome.');
    if (!(g > 0)) return setErr('A meta precisa ser maior que zero.');
    setErr('');
    setBusy(true);
    await onSubmit({ name: name.trim(), color, goal: g, goal_month: month, profession });
    setBusy(false);
  }

  return (
    <View style={{ gap: 18 }}>
      <Field label="seu nome">
        <Input value={name} onChangeText={setName} placeholder="Como quer ser chamado(a)?" maxLength={60} />
      </Field>
      <Field label="você trabalha com">
        <Segmented value={profession} onChange={(v) => setProfession(v as Profession)} options={PROFESSIONS} />
      </Field>
      <Field label="cor de destaque">
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          {APP_COLORS.map((c) => {
            const on = c.toLowerCase() === color.toLowerCase();
            return (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`Cor ${c}`}
                onPress={() => setColor(c)}
                style={{ width: 40, height: 40, borderRadius: 40, padding: 3, borderWidth: 2, borderColor: on ? t.ink : 'transparent' }}
              >
                <View style={{ flex: 1, borderRadius: 40, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <Text style={[F.heavy, { color: textOn(c), fontSize: 12 }]}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Field>
      <Field label="meta financeira (R$)">
        <Input value={goal} onChangeText={setGoal} keyboardType="numeric" />
      </Field>
      <Field label="até qual mês?">
        <Segmented value={month} onChange={setMonth} options={months} />
      </Field>
      {err ? <Text style={[F.medium, { color: t.danger }]}>{err}</Text> : null}
      <Button label={submitLabel} accent onPress={submit} loading={busy} />
    </View>
  );
}
