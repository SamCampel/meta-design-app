import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AddForm, AreaPicker, Bar, Button, Card, CheckRow, Divider, F, Input, Muted, Screen, SectionHead, Segmented, Tag, useTheme } from '../../components/ui';
import { Area, AREA_KEYS } from '../../lib/constants';
import { dayStats, ReviewStatus, useData, Review } from '../../lib/data';
import { addDays, DAY_NAMES, dayKey, monday, shortDate, todayKey } from '../../lib/dates';

type Draft = Record<Area, { status: ReviewStatus; note: string }>;

function buildDraft(weekStart: string, reviews: Review[]): Draft {
  const next = {} as Draft;
  for (const a of AREA_KEYS) {
    const r = reviews.find((x) => x.week_start === weekStart && x.area === a);
    next[a] = { status: r?.status ?? null, note: r?.note ?? '' };
  }
  return next;
}

export default function Week() {
  const t = useTheme();
  const d = useData();
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<string>(todayKey());
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<Area>('ig');
  const [saved, setSaved] = useState(false);
  const tk = todayKey();

  const days = useMemo(() => {
    const m = addDays(monday(new Date()), offset * 7);
    return Array.from({ length: 7 }, (_, i) => addDays(m, i));
  }, [offset]);
  const weekStart = dayKey(days[0]);

  // Rascunho da revisão: refeito quando muda a semana ou chegam revisões do servidor
  // (ajuste durante o render, sem efeito — https://react.dev/learn/you-might-not-need-an-effect).
  const [draft, setDraft] = useState<Draft>(() => buildDraft(weekStart, d.reviews));
  const [src, setSrc] = useState({ week: weekStart, reviews: d.reviews });
  if (src.week !== weekStart || src.reviews !== d.reviews) {
    if (src.week !== weekStart) {
      setSaved(false);
      setOpen(days.some((x) => dayKey(x) === tk) ? tk : weekStart);
    }
    setSrc({ week: weekStart, reviews: d.reviews });
    setDraft(buildDraft(weekStart, d.reviews));
  }

  let total = 0;
  let done = 0;
  for (const day of days) {
    const s = dayStats(d, dayKey(day));
    total += s.total;
    done += s.done;
  }
  const openDay = days.find((x) => dayKey(x) === open);
  const openTasks = openDay ? d.tasks.filter((x) => x.day === open) : [];

  return (
    <Screen title="Semana" subtitle={`${shortDate(weekStart)} – ${shortDate(dayKey(days[6]))}`}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Arrow label="‹" onPress={() => setOffset((o) => o - 1)} a11y="Semana anterior" />
          <Pressable onPress={() => setOffset(0)} disabled={offset === 0}>
            <Text style={[F.medium, { color: t.ink, fontSize: 15 }]}>{offset === 0 ? 'esta semana' : 'voltar para hoje'}</Text>
          </Pressable>
          <Arrow label="›" onPress={() => setOffset((o) => o + 1)} a11y="Próxima semana" />
        </View>

        {/* faixa de dias, como o calendário da referência */}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {days.map((day) => {
            const k = dayKey(day);
            const s = dayStats(d, k);
            const sel = k === open;
            const isToday = k === tk;
            return (
              <Pressable
                key={k}
                onPress={() => setOpen(sel ? '' : k)}
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: 16,
                  gap: 4,
                  backgroundColor: sel ? t.accent : t.soft,
                  borderWidth: 1.5,
                  borderColor: isToday && !sel ? t.ink : 'transparent',
                }}
              >
                <Text style={[F.medium, { fontSize: 10, color: sel ? t.onAccent : t.muted }]}>{DAY_NAMES[day.getDay()].slice(0, 3).toLowerCase()}</Text>
                <Text style={[F.semibold, { fontSize: 16, color: sel ? t.onAccent : t.ink }]}>{day.getDate()}</Text>
                <View style={{ width: 5, height: 5, borderRadius: 5, backgroundColor: s.total === 0 ? 'transparent' : sel ? t.onAccent : s.ratio >= 1 ? t.accent : t.muted }} />
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: 18 }}>
          <Bar ratio={total ? done / total : 0} />
          <Muted style={{ marginTop: 8 }}>
            {done} de {total} itens feitos ({total ? Math.round((done / total) * 100) : 0}%), incluindo hábitos.
          </Muted>
        </View>
      </Card>

      {openDay ? (
        <Card>
          <SectionHead
            title={`${DAY_NAMES[openDay.getDay()]} ${openDay.getDate()}`}
            right={`${dayStats(d, open).done}/${dayStats(d, open).total}`}
          />
          {openTasks.length === 0 ? <Muted>Nenhuma tarefa neste dia.</Muted> : null}
          {openTasks.map((x) => (
            <CheckRow key={x.id} label={x.title} area={x.area} done={x.done} onToggle={() => d.toggleTask(x.id)} onRemove={() => d.removeTask(x.id)} />
          ))}
          <AddForm label="tarefa para este dia">
            {(close) => (
              <>
                <Input value={title} onChangeText={setTitle} placeholder="Nova tarefa" maxLength={200} autoFocus />
                <AreaPicker value={area} onChange={setArea} />
                <Button
                  label="Adicionar"
                  accent
                  onPress={() => {
                    if (!title.trim()) return;
                    d.addTask(title.trim(), area, open);
                    setTitle('');
                    close();
                  }}
                />
              </>
            )}
          </AddForm>
        </Card>
      ) : null}

      <Card>
        <SectionHead title="Revisão de domingo" />
        <Muted style={{ marginTop: -4 }}>Como foi sua semana em cada área? O que ficou pra trás aparece automaticamente.</Muted>
        {AREA_KEYS.map((a, idx) => {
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
            <View key={a}>
              {idx === 0 ? <View style={{ height: 14 }} /> : <Divider />}
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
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
                  style={{ minHeight: 76, textAlignVertical: 'top', paddingTop: 12 }}
                />
              </View>
            </View>
          );
        })}
        <View style={{ marginTop: 18 }}>
          <Button
            label={saved ? 'Revisão salva ✓' : 'Salvar revisão'}
            accent={saved}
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

function Arrow({ label, onPress, a11y }: { label: string; onPress: () => void; a11y: string }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: t.soft, opacity: pressed ? 0.7 : 1 })}
    >
      <Text style={[F.medium, { color: t.ink, fontSize: 22, lineHeight: 24 }]}>{label}</Text>
    </Pressable>
  );
}
