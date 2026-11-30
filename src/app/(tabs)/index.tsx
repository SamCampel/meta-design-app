import { useState } from 'react';
import { Text, View } from 'react-native';
import { AreaPicker, Bar, Button, Card, CheckRow, H2, Input, Muted, Screen, useTheme } from '../../components/ui';
import { Area } from '../../lib/constants';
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
  const total = d.jobs.reduce((a, j) => a + j.value, 0);
  const goalRatio = Math.min(1, total / d.profile.goal);
  const st = dayStats(d, today);
  const tasks = d.tasks.filter((x) => x.day === today);

  return (
    <Screen>
      <View style={{ backgroundColor: t.accent, borderRadius: 20, padding: 20, marginBottom: 14 }}>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>Oi, {d.profile.name}!</Text>
        <Text style={{ color: '#fff', opacity: 0.9 }}>
          {DAY_NAMES[now.getDay()]}, {now.getDate()} de {MONTHS[now.getMonth()]}
        </Text>
        <View style={{ flexDirection: 'row', gap: 22, marginTop: 16, flexWrap: 'wrap' }}>
          <Stat big={String(daysUntil(d.profile.goal_month))} small="dias até o prazo" />
          <Stat big={`${Math.round(goalRatio * 100)}%`} small={`${brl(total)} de ${brl(d.profile.goal)}`} />
          <Stat big={`${Math.round(st.ratio * 100)}%`} small="do dia feito" />
        </View>
        <View style={{ height: 8, backgroundColor: 'rgba(255,255,255,.3)', borderRadius: 99, marginTop: 16, overflow: 'hidden' }}>
          <View style={{ width: `${goalRatio * 100}%`, height: '100%', backgroundColor: '#fff' }} />
        </View>
      </View>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <H2>Progresso do dia</H2>
          <Muted>
            {st.done} de {st.total}
          </Muted>
        </View>
        <Bar ratio={st.ratio} />
        <Muted style={{ marginTop: 8 }}>
          {st.ratio >= 1 ? 'Dia completo! Você está mais perto da meta.' : st.ratio >= 0.5 ? 'Mais da metade feita, segue firme.' : 'Cada check te aproxima do objetivo.'}
        </Muted>
      </Card>

      <Card>
        <H2>Hábitos diários</H2>
        {d.habits.length === 0 ? <Muted>Adicione hábitos que você quer repetir todo dia.</Muted> : null}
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
        <View style={{ gap: 8, marginTop: 12 }}>
          <Input value={habitTitle} onChangeText={setHabitTitle} placeholder="Novo hábito" maxLength={140} />
          <AreaPicker value={habitArea} onChange={setHabitArea} />
          <Button
            label="Adicionar hábito"
            ghost
            onPress={() => {
              if (!habitTitle.trim()) return;
              d.addHabit(habitTitle.trim(), habitArea);
              setHabitTitle('');
            }}
          />
        </View>
      </Card>

      <Card>
        <H2>Tarefas de hoje</H2>
        {tasks.length === 0 ? <Muted>Nada pra hoje ainda. Adicione uma tarefa ou puxe uma ideia.</Muted> : null}
        {tasks.map((x) => (
          <CheckRow key={x.id} label={x.title} area={x.area} done={x.done} onToggle={() => d.toggleTask(x.id)} onRemove={() => d.removeTask(x.id)} />
        ))}
        <View style={{ gap: 8, marginTop: 12 }}>
          <Input value={taskTitle} onChangeText={setTaskTitle} placeholder="Nova tarefa" maxLength={200} />
          <AreaPicker value={taskArea} onChange={setTaskArea} />
          <Button
            label="Adicionar tarefa"
            onPress={() => {
              if (!taskTitle.trim()) return;
              d.addTask(taskTitle.trim(), taskArea, today);
              setTaskTitle('');
            }}
          />
        </View>
      </Card>
    </Screen>
  );
}

function Stat({ big, small }: { big: string; small: string }) {
  return (
    <View>
      <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>{big}</Text>
      <Text style={{ color: '#fff', opacity: 0.85, fontSize: 13 }}>{small}</Text>
    </View>
  );
}
