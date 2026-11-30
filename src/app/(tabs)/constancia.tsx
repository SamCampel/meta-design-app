import { Text, View } from 'react-native';
import { Bar, Card, H2, Muted, Screen, Tag, useTheme } from '../../components/ui';
import { AREA_KEYS, AREAS } from '../../lib/constants';
import { dayStats, useData } from '../../lib/data';
import { addDays, dayKey, monday, shortDate, startOfDay, todayKey } from '../../lib/dates';

const LABEL = { sim: 'Consegui', parcial: 'Em parte', nao: 'Não consegui' } as const;

export default function Consistency() {
  const t = useTheme();
  const d = useData();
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

  const weeks = [...new Set(d.reviews.map((r) => r.week_start))].sort().reverse().slice(0, 8);

  return (
    <Screen title="Constância">
      <Card>
        <Muted>Sequência atual</Muted>
        <Text style={{ color: t.ink, fontSize: 40, fontWeight: '800' }}>
          {streak} {streak === 1 ? 'dia' : 'dias'}
        </Text>
        <Muted>dias seguidos com pelo menos 70% do dia feito</Muted>
      </Card>

      <Card>
        <H2>Últimos 35 dias</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {cells.map((c) => (
            <View
              key={c.k}
              style={{
                width: '12%',
                aspectRatio: 1,
                borderRadius: 6,
                backgroundColor: c.ratio > 0 ? t.accent : t.line,
                opacity: c.future ? 0.3 : c.ratio > 0 ? 0.25 + c.ratio * 0.75 : 1,
              }}
            />
          ))}
        </View>
        <Muted style={{ marginTop: 10 }}>Seg a Dom em cada linha. Mais forte = mais coisas feitas.</Muted>
      </Card>

      <Card>
        <H2>Por área (últimos 28 dias)</H2>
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
            <View key={a} style={{ marginVertical: 8, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: t.ink, fontWeight: '600' }}>{AREAS[a].name}</Text>
                <Muted>
                  {Math.round(r * 100)}% · {done}/{tot}
                </Muted>
              </View>
              <Bar ratio={r} color={AREAS[a].color} />
            </View>
          );
        })}
      </Card>

      <Card>
        <H2>Revisões das semanas</H2>
        {weeks.length === 0 ? <Muted>Faça a revisão de domingo na aba Semana para ver o histórico aqui.</Muted> : null}
        {weeks.map((w) => (
          <View key={w} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line, gap: 6 }}>
            <Text style={{ color: t.ink, fontWeight: '700' }}>Semana de {shortDate(w)}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {d.reviews
                .filter((r) => r.week_start === w && r.status)
                .map((r) => (
                  <View key={r.area} style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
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
