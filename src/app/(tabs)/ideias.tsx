import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Empty, F, Glow, Muted, RemoveBtn, Screen, SectionHead, Segmented, Tag, useTheme } from '../../components/ui';
import { COPY, IdeaBank, ideasFor, Profession } from '../../lib/constants';
import { useData } from '../../lib/data';
import { addDays, DAY_NAMES, dayKey } from '../../lib/dates';

function pick(bank: IdeaBank, cat: string, avoid?: string) {
  const list = bank[cat].list;
  let i = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1) while (i === avoid) i = list[Math.floor(Math.random() * list.length)];
  return i;
}

export default function Ideas() {
  const { profile } = useData();
  const profession = profile?.profession ?? 'design';
  // a key recomeça a tela quando a profissão muda (o banco de ideias é outro)
  return <IdeasScreen key={profession} profession={profession} />;
}

function IdeasScreen({ profession }: { profession: Profession }) {
  const t = useTheme();
  const d = useData();
  const IDEAS = ideasFor(profession);
  const CATS = Object.keys(IDEAS);
  const [cat, setCat] = useState(CATS[0]);
  const [idea, setIdea] = useState(() => pick(IDEAS, CATS[0]));
  const [day, setDay] = useState(dayKey(new Date()));
  const [msg, setMsg] = useState('');
  const next7 = Array.from({ length: 7 }, (_, i) => {
    const x = addDays(new Date(), i);
    return { value: dayKey(x), label: i === 0 ? 'Hoje' : `${DAY_NAMES[x.getDay()].slice(0, 3)} ${x.getDate()}` };
  });

  return (
    <Screen title="Ideias" subtitle={COPY[profession].ideasSubtitle}>
      <View style={{ marginBottom: 14 }}>
        <Segmented
          value={cat}
          onChange={(c) => {
            setCat(c);
            setIdea(pick(IDEAS, c));
            setMsg('');
          }}
          options={CATS.map((c) => ({ value: c, label: c }))}
        />
      </View>

      <Card style={{ overflow: 'hidden' }}>
        <Glow color={t.accent} style={{ left: -80, top: -90, opacity: t.dark ? 0.15 : 0.3 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Tag area={IDEAS[cat].area} />
          <Muted style={{ fontSize: 12 }}>ideia</Muted>
        </View>
        <Text style={[F.regular, { color: t.ink, fontSize: 24, lineHeight: 31, letterSpacing: -0.6, marginTop: 16, marginBottom: 12 }]}>{idea}</Text>
        <Muted>Formato sugerido: {IDEAS[cat].format}</Muted>
        <View style={{ marginTop: 16, alignSelf: 'flex-start' }}>
          <Button
            label="Outra ideia ↻"
            small
            onPress={() => {
              setIdea(pick(IDEAS, cat, idea));
              setMsg('');
            }}
          />
        </View>

        <View style={{ marginTop: 20, padding: 14, borderRadius: 20, backgroundColor: t.soft, gap: 10 }}>
          <Muted style={{ fontSize: 12 }}>colocar no planner em</Muted>
          <Segmented value={day} onChange={setDay} options={next7} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <View style={{ flex: 1 }}>
              <Button
                label="No planner"
                accent
                onPress={async () => {
                  await d.addTask(idea, IDEAS[cat].area, day);
                  setMsg('Adicionada ao planner!');
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Guardar"
                onPress={async () => {
                  await d.saveIdea(idea, IDEAS[cat].area);
                  setMsg('Ideia guardada.');
                }}
              />
            </View>
          </View>
          {msg ? <Muted style={{ textAlign: 'center' }}>{msg}</Muted> : null}
        </View>
      </Card>

      <Card>
        <SectionHead title="Ideias guardadas" right={d.ideas.length ? `${d.ideas.length}` : undefined} />
        {d.ideas.length === 0 ? <Empty>Guarde ideias boas aqui pra usar depois.</Empty> : null}
        {d.ideas.map((i, idx) => (
          <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, borderTopWidth: idx ? 1 : 0, borderTopColor: t.line }}>
            <Text style={[F.medium, { flex: 1, color: t.ink, fontSize: 15 }]}>{i.title}</Text>
            <Tag area={i.area} short />
            <RemoveBtn onPress={() => d.removeIdea(i.id)} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
