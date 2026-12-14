import { useState } from 'react';
import { Text, View } from 'react-native';
import { Bar, Big, Button, Card, Divider, Empty, F, Field, Input, Muted, RemoveBtn, Screen, SectionHead, useTheme } from '../../components/ui';
import { COPY } from '../../lib/constants';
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
  const ratio = total / d.profile.goal;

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
    <Screen title="Finanças" subtitle="Cada job registrado enche a barra da sua meta.">
      <Card>
        <Muted>juntado até agora</Muted>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
          <Big>{brl(total)}</Big>
          <View style={{ backgroundColor: t.accent, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 }}>
            <Text style={[F.semibold, { color: t.onAccent, fontSize: 12 }]}>{Math.round(Math.min(1, ratio) * 100)}%</Text>
          </View>
        </View>
        <View style={{ marginTop: 12 }}>
          <Bar ratio={ratio} height={12} />
        </View>
        <Divider />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Mini label="falta" value={brl(rest)} />
          <Mini label="por semana" value={rest > 0 ? brl(rest / weeks) : '—'} />
          <Mini label="semanas" value={String(weeks)} />
        </View>
        <Muted style={{ marginTop: 12 }}>
          {rest > 0 ? `Meta de ${brl(d.profile.goal)}.` : 'Meta batida! Hora de definir a próxima no Perfil.'}
        </Muted>
      </Card>

      <Card>
        <SectionHead title="Registrar serviço" />
        <View style={{ gap: 12 }}>
          <Field label="serviço">
            <Input value={service} onChangeText={setService} placeholder={COPY[d.profile.profession].service} maxLength={140} />
          </Field>
          <Field label="cliente">
            <Input value={client} onChangeText={setClient} placeholder="Nome do cliente" maxLength={140} />
          </Field>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Field label="valor (R$)">
                <Input value={value} onChangeText={setValue} placeholder="0,00" keyboardType="decimal-pad" />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="data">
                <Input value={day} onChangeText={setDay} placeholder="AAAA-MM-DD" />
              </Field>
            </View>
          </View>
          {err ? <Text style={[F.medium, { color: t.danger }]}>{err}</Text> : null}
          <Button label="Adicionar serviço" accent onPress={add} />
        </View>
      </Card>

      <Card>
        <SectionHead title="Serviços feitos" right={d.jobs.length ? `${d.jobs.length}` : undefined} />
        {d.jobs.length === 0 ? <Empty>Nenhum serviço ainda. O primeiro job conta!</Empty> : null}
        {d.jobs.map((j, i) => (
          <View key={j.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
            <View style={{ width: 40, height: 40, borderRadius: 40, backgroundColor: t.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={[F.semibold, { color: t.ink, fontSize: 14 }]}>{(j.client || j.service).trim().charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[F.semibold, { color: t.ink, fontSize: 15 }]}>{j.service}</Text>
              <Muted>
                {shortDate(j.day)}
                {j.client ? ` · ${j.client}` : ''}
              </Muted>
            </View>
            <Text style={[F.semibold, { color: t.ink, fontSize: 15 }]}>{brl(j.value)}</Text>
            <RemoveBtn onPress={() => d.removeJob(j.id)} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
      <Text style={[F.semibold, { color: t.ink, fontSize: 16, marginTop: 2 }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}
