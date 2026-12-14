import { useState } from 'react';
import { Text, View } from 'react-native';
import { AddForm, AreaPicker, Avatar, Bar, Button, Card, CheckRow, Empty, F, Glow, Input, Muted, Screen, SectionHead, ThemeToggle, useTheme } from '../../components/ui';
import { Area, COPY } from '../../lib/constants';
import { dayStats, useData } from '../../lib/data';
import { brl, DAY_NAMES, daysUntil, MONTHS, todayKey } from '../../lib/dates';

export default function Today() {
  const t = useTheme();
  const d = useData();
  const today = todayKey();
  const now = new Date();
  const [habitTitle, setHabitTitle] = useState('');
  const [habitArea, setHabitArea] = useState<Area>('ig');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskArea, setTaskArea] = useState<Area>('ig');

  if (!d.profile) return null;
  const copy = COPY[d.profile.profession];
  const total = d.jobs.reduce((a, j) => a + j.value, 0);
  const goalRatio = Math.min(1, total / d.profile.goal);
  const st = dayStats(d, today);
  const tasks = d.tasks.filter((x) => x.day === today);
  // destaque sobre o card preto: uma cor quase preta sumiria
  const hi = t.onAccent === '#FFFFFF' && t.accent.toLowerCase() === '#212529' ? '#FFFFFF' : t.accent;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <Avatar size={44} />
        <View style={{ flex: 1 }}>
          <Muted style={{ fontSize: 14 }}>
            {DAY_NAMES[now.getDay()].toLowerCase()}, {now.getDate()} de {MONTHS[now.getMonth()].toLowerCase()}
          </Muted>
          <Text style={[F.regular, { color: t.ink, fontSize: 34, lineHeight: 38, letterSpacing: -1.2 }]} numberOfLines={1} adjustsFontSizeToFit>
            oi, {d.profile.name}
          </Text>
        </View>
        <ThemeToggle />
      </View>

      {/* resumo da meta */}
      <Card dark style={{ overflow: 'hidden', padding: 22 }}>
        <Glow color={hi} style={{ right: -60, bottom: -90, opacity: 0.25 }} />
        <Muted style={{ color: '#9A9A93' }}>juntado até agora</Muted>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginTop: 2 }}>
          <Text style={[F.light, { color: '#fff', fontSize: 44, letterSpacing: -1.5, lineHeight: 50 }]}>{brl(total)}</Text>
          <Text style={[F.regular, { color: '#9A9A93', fontSize: 14 }]}>de {brl(d.profile.goal)}</Text>
        </View>
        <View style={{ marginTop: 14 }}>
          <Bar ratio={goalRatio} color={hi} track="rgba(255,255,255,0.12)" height={8} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Stat big={`${Math.round(goalRatio * 100)}%`} small="da meta" hi={hi} />
          <Stat big={String(daysUntil(d.profile.goal_month))} small="dias até o prazo" />
          <Stat big={`${Math.round(st.ratio * 100)}%`} small="do dia feito" />
        </View>
      </Card>

      <Card>
        <SectionHead title="Progresso do dia" right={`${st.done} de ${st.total}`} />
        <Bar ratio={st.ratio} />
        <Muted style={{ marginTop: 10 }}>
          {st.ratio >= 1 ? 'Dia completo! Você está mais perto da meta.' : st.ratio >= 0.5 ? 'Mais da metade feita, segue firme.' : 'Cada check te aproxima do objetivo.'}
        </Muted>
      </Card>

      <Card>
        <SectionHead title="Hábitos diários" right={d.habits.length ? `${d.habits.length}` : undefined} />
        {d.habits.length === 0 ? <Empty>Adicione hábitos que você quer repetir todo dia.</Empty> : null}
        {d.habits.map((h) => (
          <CheckRow
            key={h.id}
            label={h.title}
            area={h.area}
            done={d.logs.some((l) => l.habit_id === h.id && l.day === today)}
            onToggle={() => d.toggleHabit(h.id, today)}
            onRemove={() => d.removeHabit(h.id)}
          />
        ))}
        <AddForm label="novo hábito">
          {(close) => (
            <>
              <Input value={habitTitle} onChangeText={setHabitTitle} placeholder="Ex: 30 min de estudo" maxLength={140} autoFocus />
              <AreaPicker value={habitArea} onChange={setHabitArea} />
              <Button
                label="Adicionar hábito"
                accent
                onPress={() => {
                  if (!habitTitle.trim()) return;
                  d.addHabit(habitTitle.trim(), habitArea);
                  setHabitTitle('');
                  close();
                }}
              />
            </>
          )}
        </AddForm>
      </Card>

      <Card>
        <SectionHead title="Tarefas de hoje" right={tasks.length ? `${tasks.filter((x) => x.done).length}/${tasks.length}` : undefined} />
        {tasks.length === 0 ? <Empty>Nada pra hoje ainda. Adicione uma tarefa ou puxe uma ideia.</Empty> : null}
        {tasks.map((x) => (
          <CheckRow key={x.id} label={x.title} area={x.area} done={x.done} onToggle={() => d.toggleTask(x.id)} onRemove={() => d.removeTask(x.id)} />
        ))}
        <AddForm label="nova tarefa">
          {(close) => (
            <>
              <Input value={taskTitle} onChangeText={setTaskTitle} placeholder={copy.task} maxLength={200} autoFocus />
              <AreaPicker value={taskArea} onChange={setTaskArea} />
              <Button
                label="Adicionar tarefa"
                accent
                onPress={() => {
                  if (!taskTitle.trim()) return;
                  d.addTask(taskTitle.trim(), taskArea, today);
                  setTaskTitle('');
                  close();
                }}
              />
            </>
          )}
        </AddForm>
      </Card>
    </Screen>
  );
}

function Stat({ big, small, hi }: { big: string; small: string; hi?: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 18, padding: 12 }}>
      <Text style={[F.medium, { color: hi ?? '#fff', fontSize: 22, letterSpacing: -0.5 }]}>{big}</Text>
      <Text style={[F.regular, { color: '#9A9A93', fontSize: 11, marginTop: 2 }]}>{small}</Text>
    </View>
  );
}
