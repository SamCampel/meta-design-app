import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Bar, Button, Card, H2, Input, Muted, Screen, useTheme } from '../../components/ui';
import { useData } from '../../lib/data';
import { brl, daysUntil, shortDate, todayKey } from '../../lib/dates';

export default function Finance() {
  const t = useTheme();
  const d = useData();
  const [service, setService] = useState('');
  const [client, setClient] = useState('');
  const [value, setValue] = useState('');
  const [day, setDay] = useState(todayKey());
  const [err, setErr] = useState('');

  if (!d.profile) return null;
  const total = d.jobs.reduce((a, j) => a + j.value, 0);
  const rest = Math.max(0, d.profile.goal - total);
  const weeks = Math.max(1, Math.ceil(daysUntil(d.profile.goal_month) / 7));

  function add() {
    const v = Number(value.replace(/\./g, '').replace(',', '.'));
    if (!service.trim()) return setErr('Escreva qual foi o serviço.');
    if (!(v >= 0) || value.trim() === '') return setErr('Valor inválido.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return setErr('Data no formato AAAA-MM-DD.');
    setErr('');
    d.addJob({ service: service.trim(), client: client.trim(), value: v, day });
    setService('');
    setClient('');
    setValue('');
  }

  return (
    <Screen title="Finanças">
      <Card>
        <Muted>Juntado até agora</Muted>
        <Text style={{ color: t.ink, fontSize: 40, fontWeight: '800', marginVertical: 6 }}>{brl(total)}</Text>
        <Bar ratio={total / d.profile.goal} />
        <Muted style={{ marginTop: 8 }}>
          {rest > 0
            ? `Faltam ${brl(rest)} para ${brl(d.profile.goal)}. Dá ${brl(rest / weeks)} por semana nas próximas ${weeks} semanas.`
            : 'Meta batida! Hora de definir a próxima no Perfil.'}
        </Muted>
      </Card>

      <Card>
        <H2>Registrar serviço</H2>
        <View style={{ gap: 8 }}>
          <Input value={service} onChangeText={setService} placeholder="Serviço (ex: capa de single)" maxLength={140} />
          <Input value={client} onChangeText={setClient} placeholder="Cliente" maxLength={140} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Input value={value} onChangeText={setValue} placeholder="Valor R$" keyboardType="decimal-pad" style={{ flex: 1 }} />
            <Input value={day} onChangeText={setDay} placeholder="AAAA-MM-DD" style={{ flex: 1 }} />
          </View>
          {err ? <Text style={{ color: '#C92A2A' }}>{err}</Text> : null}
          <Button label="Adicionar" onPress={add} />
        </View>
      </Card>

      <Card>
        <H2>Serviços feitos</H2>
        {d.jobs.length === 0 ? <Muted>Nenhum serviço ainda. O primeiro job conta!</Muted> : null}
        {d.jobs.map((j) => (
          <View key={j.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontWeight: '600' }}>{j.service}</Text>
              <Muted>
                {shortDate(j.day)}
                {j.client ? ` · ${j.client}` : ''}
              </Muted>
            </View>
            <Text style={{ color: t.ink, fontWeight: '700' }}>{brl(j.value)}</Text>
            <Pressable accessibilityLabel="Remover" onPress={() => d.removeJob(j.id)} hitSlop={10} style={{ padding: 6 }}>
              <Text style={{ color: t.muted, fontSize: 20 }}>×</Text>
            </Pressable>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
