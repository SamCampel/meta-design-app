import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Bar, Button, Card, CheckRow, H2, Input, Muted, Screen, Segmented, Tag, useTheme } from '../../components/ui';
import { Area, AREA_KEYS, AREAS } from '../../lib/constants';
import { dayStats, ReviewStatus, useData } from '../../lib/data';
import { addDays, DAY_NAMES, dayKey, monday, shortDate, todayKey } from '../../lib/dates';

type Draft = Record<Area, { status: ReviewStatus; note: string }>;

export default function Week() {
  const t = useTheme();
  const d = useData();
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<string>(todayKey());
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<Area>('ig');
  const [saved, setSaved] = useState(false);

  const days = useMemo(() => {
    const m = addDays(monday(new Date()), offset * 7);
    return Array.from({ length: 7 }, (_, i) => addDays(m, i));
  }, [offset]);
  const weekStart = dayKey(days[0]);

  const [draft, setDraft] = useState<Draft>({} as Draft);
  useEffect(() => {
    const next = {} as Draft;
    for (const a of AREA_KEYS) {
      const r = d.reviews.find((x) => x.week_start === weekStart && x.area === a);
      next[a] = { status: r?.status ?? null, note: r?.note ?? '' };
    }
    setDraft(next);
  }, [weekStart, d.reviews]);
  useEffect(() => setSaved(false), [weekStart]);

  let total = 0;
  let done = 0;
  for (const day of days) {
    const s = dayStats(d, dayKey(day));
    total += s.total;
    done += s.done;
  }

  return (
    <Screen title="Semana" subtitle={`${shortDate(weekStart)} – ${shortDate(dayKey(days[6]))}`}>
      <Card>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Button label="← Anterior" ghost onPress={() => setOffset((o) => o - 1)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Próxima →" ghost onPress={() => setOffset((o) => o + 1)} />
          </View>
        </View>
        <Bar ratio={total ? done / total : 0} />
        <Muted style={{ marginTop: 8 }}>
          {done} de {total} itens feitos ({total ? Math.round((done / total) * 100) : 0}%), incluindo hábitos.
        </Muted>
      </Card>

      {days.map((day) => {
        const k = dayKey(day);
        const s = dayStats(d, k);
        const tasks = d.tasks.filter((x) => x.day === k);
        const isOpen = open === k;
        return (
          <Card key={k} style={k === todayKey() ? { borderColor: t.accent, borderWidth: 2 } : undefined}>
            <Pressable onPress={() => setOpen(isOpen ? '' : k)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 }}>
              <Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>
                {DAY_NAMES[day.getDay()]} {day.getDate()}
              </Text>
              <Muted>
                {s.done}/{s.total} {isOpen ? '▴' : '▾'}
              </Muted>
            </Pressable>
            {isOpen ? (
              <View style={{ marginTop: 6 }}>
                {tasks.map((x) => (
                  <CheckRow key={x.id} label={x.title} area={x.area} done={x.done} onToggle={() => d.toggleTask(x.id)} onRemove={() => d.removeTask(x.id)} />
                ))}
                <View style={{ gap: 8, marginTop: 10 }}>
                  <Input value={title} onChangeText={setTitle} placeholder="Nova tarefa para este dia" maxLength={200} />
                  <Segmented value={area} onChange={(v) => setArea(v as Area)} options={AREA_KEYS.map((a) => ({ value: a, label: AREAS[a].name }))} />
                  <Button
                    label="Adicionar"
                    onPress={() => {
                      if (!title.trim()) return;
                      d.addTask(title.trim(), area, k);
                      setTitle('');
                    }}
                  />
                </View>
              </View>
            ) : null}
          </Card>
        );
      })}

      <Card>
        <H2>Revisão de domingo</H2>
        <Muted>Como foi sua semana em cada área? O que ficou pra trás aparece automaticamente.</Muted>
        {AREA_KEYS.map((a) => {
          let at = 0;
          let ad = 0;
          const missed: string[] = [];
          for (const day of days) {
            const k = dayKey(day);
            const s = dayStats(d, k, a);
            at += s.total;
            ad += s.done;
            d.tasks.filter((x) => x.day === k && x.area === a && !x.done).forEach((x) => missed.push(x.title));
          }
          const cur = draft[a] ?? { status: null, note: '' };
          return (
            <View key={a} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line, gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Tag area={a} />
                <Muted>
                  {ad}/{at} feitos
                </Muted>
              </View>
              {missed.length ? <Muted>Ficou pra trás: {missed.slice(0, 4).join(', ') + (missed.length > 4 ? '…' : '')}</Muted> : null}
              <Segmented
                value={cur.status}
                onChange={(v) => setDraft((p) => ({ ...p, [a]: { ...cur, status: v as ReviewStatus } }))}
                options={[
                  { value: 'sim', label: 'Consegui' },
                  { value: 'parcial', label: 'Em parte' },
                  { value: 'nao', label: 'Não consegui' },
                ]}
              />
              <Input
                value={cur.note}
                onChangeText={(note) => setDraft((p) => ({ ...p, [a]: { ...cur, note } }))}
                placeholder="O que funcionou, o que mudar?"
                multiline
                maxLength={2000}
                style={{ minHeight: 70, textAlignVertical: 'top', paddingTop: 10 }}
              />
            </View>
          );
        })}
        <View style={{ marginTop: 12 }}>
          <Button
            label={saved ? 'Revisão salva ✓' : 'Salvar revisão'}
            onPress={async () => {
              await d.saveReviews(weekStart, AREA_KEYS.map((a) => ({ area: a, status: draft[a]?.status ?? null, note: draft[a]?.note ?? '' })));
              setSaved(true);
            }}
          />
        </View>
      </Card>
    </Screen>
  );
}
