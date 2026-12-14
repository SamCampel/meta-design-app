import { Text, View } from 'react-native';
import { Bar, Big, Card, Empty, F, Glow, Muted, Screen, SectionHead, Tag, useAreas, useTheme } from '../../components/ui';
import { AREA_KEYS } from '../../lib/constants';
import { dayStats, useData } from '../../lib/data';
import { addDays, dayKey, monday, shortDate, startOfDay, todayKey } from '../../lib/dates';

const LABEL = { sim: 'Consegui', parcial: 'Em parte', nao: 'Não consegui' } as const;
const WEEKDAYS = ['s', 't', 'q', 'q', 's', 's', 'd'];

export default function Consistency() {
  const t = useTheme();
  const d = useData();
  const areas = useAreas();
  const today = startOfDay();
  const tk = todayKey();

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const s = dayStats(d, dayKey(addDays(today, -i)));
    if (s.total && s.ratio >= 0.7) streak++;
    else if (i > 0) break;
  }

  const start = addDays(monday(today), -28);
  const cells = Array.from({ length: 35 }, (_, i) => {
    const k = dayKey(addDays(start, i));
    return { k, future: k > tk, ratio: dayStats(d, k).ratio };
  });
  const rows = Array.from({ length: 5 }, (_, r) => cells.slice(r * 7, r * 7 + 7));

  const weeks = [...new Set(d.reviews.map((r) => r.week_start))].sort().reverse().slice(0, 8);

  return (
    <Screen title="Constância">
      <Card style={{ overflow: 'hidden' }}>
        <Glow color={t.accent} style={{ right: -50, top: -70, opacity: t.dark ? 0.18 : 0.4 }} />
        <Muted>sequência atual</Muted>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <Big style={{ fontSize: 64, lineHeight: 70 }}>{streak}</Big>
          <Text style={[F.regular, { color: t.ink, fontSize: 20 }]}>{streak === 1 ? 'dia' : 'dias'}</Text>
        </View>
        <Muted>seguidos com pelo menos 70% do dia feito</Muted>
      </Card>

      <Card>
        <SectionHead title="Últimos 35 dias" />
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {WEEKDAYS.map((w, i) => (
              <Muted key={i} style={{ flex: 1, textAlign: 'center', fontSize: 11 }}>
                {w}
              </Muted>
            ))}
          </View>
          {rows.map((row, r) => (
            <View key={r} style={{ flexDirection: 'row', gap: 6 }}>
              {row.map((c) => (
                <View
                  key={c.k}
                  style={{
                    flex: 1,
                    aspectRatio: 1,
                    borderRadius: 10,
                    backgroundColor: c.ratio > 0 ? t.accent : t.soft,
                    opacity: c.future ? 0.35 : c.ratio > 0 ? 0.3 + c.ratio * 0.7 : 1,
                    borderWidth: c.k === tk ? 2 : 0,
                    borderColor: t.ink,
                  }}
                />
              ))}
            </View>
          ))}
        </View>
        <Muted style={{ marginTop: 12 }}>Mais forte = mais coisas feitas. O contorno marca hoje.</Muted>
      </Card>

      <Card>
        <SectionHead title="Por área" right="últimos 28 dias" />
        <View style={{ gap: 16 }}>
          {AREA_KEYS.map((a) => {
            let tot = 0;
            let done = 0;
            for (let i = 0; i < 28; i++) {
              const s = dayStats(d, dayKey(addDays(today, -i)), a);
              tot += s.total;
              done += s.done;
            }
            const r = tot ? done / tot : 0;
            return (
              <View key={a} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Tag area={a} />
                  <Text style={[F.medium, { color: t.ink, fontSize: 13 }]}>
                    {Math.round(r * 100)}% <Text style={{ color: t.muted }}>· {done}/{tot}</Text>
                  </Text>
                </View>
                <Bar ratio={r} color={areas[a].color} height={8} />
              </View>
            );
          })}
        </View>
      </Card>

      <Card>
        <SectionHead title="Revisões das semanas" />
        {weeks.length === 0 ? <Empty>Faça a revisão de domingo na aba Semana para ver o histórico aqui.</Empty> : null}
        {weeks.map((w, i) => (
          <View key={w} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, gap: 8 }}>
            <Text style={[F.semibold, { color: t.ink, fontSize: 15 }]}>Semana de {shortDate(w)}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              {d.reviews
                .filter((r) => r.week_start === w && r.status)
                .map((r) => (
                  <View key={r.area} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                    <Tag area={r.area} short />
                    <Muted>{LABEL[r.status!]}</Muted>
                  </View>
                ))}
            </View>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
