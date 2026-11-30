import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, H2, Muted, Screen, Segmented, Tag, useTheme } from '../../components/ui';
import { IDEAS } from '../../lib/constants';
import { useData } from '../../lib/data';
import { addDays, DAY_NAMES, dayKey } from '../../lib/dates';

const CATS = Object.keys(IDEAS);

function pick(cat: string, avoid?: string) {
  const list = IDEAS[cat].list;
  let i = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1) while (i === avoid) i = list[Math.floor(Math.random() * list.length)];
  return i;
}

export default function Ideas() {
  const t = useTheme();
  const d = useData();
  const [cat, setCat] = useState(CATS[0]);
  const [idea, setIdea] = useState(() => pick(CATS[0]));
  const [day, setDay] = useState(dayKey(new Date()));
  const [msg, setMsg] = useState('');
  const next7 = Array.from({ length: 7 }, (_, i) => {
    const x = addDays(new Date(), i);
    return { value: dayKey(x), label: i === 0 ? 'Hoje' : `${DAY_NAMES[x.getDay()]} ${x.getDate()}` };
  });

  return (
    <Screen title="Ideias" subtitle="Ideias de conteúdo para o Instagram e o TikTok.">
      <Card>
        <Segmented
          value={cat}
          onChange={(c) => {
            setCat(c);
            setIdea(pick(c));
            setMsg('');
          }}
          options={CATS.map((c) => ({ value: c, label: c }))}
        />
        <Text style={{ color: t.ink, fontSize: 21, fontWeight: '700', marginVertical: 16, lineHeight: 28 }}>{idea}</Text>
        <Muted>Formato sugerido: {IDEAS[cat].format}</Muted>
        <View style={{ gap: 8, marginTop: 14 }}>
          <Button
            label="Outra ideia"
            onPress={() => {
              setIdea(pick(cat, idea));
              setMsg('');
            }}
          />
          <Muted>Colocar no planner em:</Muted>
          <Segmented value={day} onChange={setDay} options={next7} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Button
                label="No planner"
                ghost
                onPress={async () => {
                  await d.addTask(idea, IDEAS[cat].area, day);
                  setMsg('Adicionada ao planner!');
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Guardar"
                ghost
                onPress={async () => {
                  await d.saveIdea(idea, IDEAS[cat].area);
                  setMsg('Ideia guardada.');
                }}
              />
            </View>
          </View>
          {msg ? <Muted>{msg}</Muted> : null}
        </View>
      </Card>

      <Card>
        <H2>Ideias guardadas</H2>
        {d.ideas.length === 0 ? <Muted>Guarde ideias boas aqui pra usar depois.</Muted> : null}
        {d.ideas.map((i) => (
          <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
            <Text style={{ flex: 1, color: t.ink }}>{i.title}</Text>
            <Tag area={i.area} short />
            <Pressable accessibilityLabel="Remover" onPress={() => d.removeIdea(i.id)} hitSlop={10} style={{ padding: 6 }}>
              <Text style={{ color: t.muted, fontSize: 20 }}>×</Text>
            </Pressable>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
