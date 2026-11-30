import { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Area, DEFAULT_HABITS } from './constants';
import { addDays, dayKey, todayKey } from './dates';
import { supabase } from './supabase';

export type Profile = { id: string; name: string; color: string; goal: number; goal_month: string };
export type Habit = { id: string; title: string; area: Area };
export type HabitLog = { habit_id: string; day: string };
export type Task = { id: string; title: string; area: Area; day: string; done: boolean };
export type Job = { id: string; service: string; client: string; value: number; day: string };
export type ReviewStatus = 'sim' | 'parcial' | 'nao' | null;
export type Review = { week_start: string; area: Area; status: ReviewStatus; note: string };
export type Idea = { id: string; title: string; area: Area };

type State = {
  profile: Profile | null;
  habits: Habit[];
  logs: HabitLog[];
  tasks: Task[];
  jobs: Job[];
  reviews: Review[];
  ideas: Idea[];
};

const EMPTY: State = { profile: null, habits: [], logs: [], tasks: [], jobs: [], reviews: [], ideas: [] };

type Ctx = State & {
  session: Session | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  createProfile: (p: Omit<Profile, 'id'>) => Promise<void>;
  updateProfile: (p: Partial<Omit<Profile, 'id'>>) => Promise<void>;
  addHabit: (title: string, area: Area) => Promise<void>;
  removeHabit: (id: string) => Promise<void>;
  toggleHabit: (habitId: string, day: string) => Promise<void>;
  addTask: (title: string, area: Area, day: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  addJob: (j: Omit<Job, 'id'>) => Promise<void>;
  removeJob: (id: string) => Promise<void>;
  saveReviews: (weekStart: string, items: { area: Area; status: ReviewStatus; note: string }[]) => Promise<void>;
  saveIdea: (title: string, area: Area) => Promise<void>;
  removeIdea: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const DataContext = createContext<Ctx | null>(null);

export function useData(): Ctx {
  const c = useContext(DataContext);
  if (!c) throw new Error('useData precisa estar dentro de <DataProvider>');
  return c;
}

/** Lança o erro do Supabase, se houver, para a tela mostrar. */
function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [state, setState] = useState<State>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  const reload = useCallback(async () => {
    if (!userId) {
      setState(EMPTY);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const since = dayKey(addDays(new Date(), -400));
      const [profile, habits, logs, tasks, jobs, reviews, ideas] = await Promise.all([
        supabase.from('profiles').select('id,name,color,goal,goal_month').maybeSingle(),
        supabase.from('habits').select('id,title,area').order('created_at'),
        supabase.from('habit_logs').select('habit_id,day').gte('day', since),
        supabase.from('tasks').select('id,title,area,day,done').gte('day', since).order('created_at'),
        supabase.from('jobs').select('id,service,client,value,day').order('day', { ascending: false }),
        supabase.from('weekly_reviews').select('week_start,area,status,note'),
        supabase.from('saved_ideas').select('id,title,area').order('created_at', { ascending: false }),
      ]);
      const p = check(profile);
      setState({
        profile: p ? { ...p, goal: Number(p.goal) } : null,
        habits: check(habits) as Habit[],
        logs: check(logs) ?? [],
        tasks: check(tasks) as Task[],
        jobs: (check(jobs) as Job[]).map((j) => ({ ...j, value: Number(j.value) })),
        reviews: check(reviews) as Review[],
        ideas: check(ideas) as Idea[],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar seus dados');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Roda uma alteração; se falhar, mostra o erro e recarrega do servidor. */
  const run = useCallback(
    async (fn: () => Promise<void>) => {
      try {
        setError(null);
        await fn();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Algo deu errado');
        await reload();
      }
    },
    [reload],
  );

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      session,
      loading,
      error,
      reload,

      createProfile: (p) =>
        run(async () => {
          const uid = session!.user.id;
          const prof = check(await supabase.from('profiles').insert({ id: uid, ...p }).select().single());
          const habits = check(await supabase.from('habits').insert(DEFAULT_HABITS).select('id,title,area'));
          setState((s) => ({ ...s, profile: { ...prof, goal: Number(prof.goal) }, habits: habits as Habit[] }));
        }),

      updateProfile: (p) =>
        run(async () => {
          const prof = check(await supabase.from('profiles').update(p).eq('id', session!.user.id).select().single());
          setState((s) => ({ ...s, profile: { ...prof, goal: Number(prof.goal) } }));
        }),

      addHabit: (title, area) =>
        run(async () => {
          const h = check(await supabase.from('habits').insert({ title, area }).select('id,title,area').single());
          setState((s) => ({ ...s, habits: [...s.habits, h as Habit] }));
        }),

      removeHabit: (id) =>
        run(async () => {
          setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id), logs: s.logs.filter((l) => l.habit_id !== id) }));
          check(await supabase.from('habits').delete().eq('id', id));
        }),

      toggleHabit: (habitId, day) =>
        run(async () => {
          const on = state.logs.some((l) => l.habit_id === habitId && l.day === day);
          setState((s) => ({
            ...s,
            logs: on ? s.logs.filter((l) => !(l.habit_id === habitId && l.day === day)) : [...s.logs, { habit_id: habitId, day }],
          }));
          if (on) check(await supabase.from('habit_logs').delete().eq('habit_id', habitId).eq('day', day));
          else check(await supabase.from('habit_logs').insert({ habit_id: habitId, day }));
        }),

      addTask: (title, area, day) =>
        run(async () => {
          const t = check(await supabase.from('tasks').insert({ title, area, day }).select('id,title,area,day,done').single());
          setState((s) => ({ ...s, tasks: [...s.tasks, t as Task] }));
        }),

      toggleTask: (id) =>
        run(async () => {
          const t = state.tasks.find((x) => x.id === id);
          if (!t) return;
          setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));
          check(await supabase.from('tasks').update({ done: !t.done }).eq('id', id));
        }),

      removeTask: (id) =>
        run(async () => {
          setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
          check(await supabase.from('tasks').delete().eq('id', id));
        }),

      addJob: (j) =>
        run(async () => {
          const row = check(await supabase.from('jobs').insert(j).select('id,service,client,value,day').single());
          setState((s) => ({ ...s, jobs: [{ ...(row as Job), value: Number((row as Job).value) }, ...s.jobs].sort((a, b) => b.day.localeCompare(a.day)) }));
        }),

      removeJob: (id) =>
        run(async () => {
          setState((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }));
          check(await supabase.from('jobs').delete().eq('id', id));
        }),

      saveReviews: (weekStart, items) =>
        run(async () => {
          const rows = items.map((i) => ({ week_start: weekStart, ...i }));
          check(await supabase.from('weekly_reviews').upsert(rows, { onConflict: 'user_id,week_start,area' }));
          setState((s) => ({ ...s, reviews: [...s.reviews.filter((r) => r.week_start !== weekStart), ...rows] }));
        }),

      saveIdea: (title, area) =>
        run(async () => {
          const i = check(await supabase.from('saved_ideas').insert({ title, area }).select('id,title,area').single());
          setState((s) => ({ ...s, ideas: [i as Idea, ...s.ideas] }));
        }),

      removeIdea: (id) =>
        run(async () => {
          setState((s) => ({ ...s, ideas: s.ideas.filter((i) => i.id !== id) }));
          check(await supabase.from('saved_ideas').delete().eq('id', id));
        }),

      signOut: async () => {
        await supabase.auth.signOut();
        setState(EMPTY);
      },

      deleteAccount: () =>
        run(async () => {
          check(await supabase.rpc('delete_my_account'));
          await supabase.auth.signOut();
          setState(EMPTY);
        }),
    }),
    [state, session, loading, error, reload, run],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

/** Itens do dia: hábitos contam só para hoje e dias passados. */
export function dayStats(s: Pick<State, 'habits' | 'logs' | 'tasks'>, day: string, area?: Area) {
  const habits = s.habits.filter((h) => !area || h.area === area);
  const tasks = s.tasks.filter((t) => t.day === day && (!area || t.area === area));
  const past = day <= todayKey();
  const habitsDone = past ? habits.filter((h) => s.logs.some((l) => l.habit_id === h.id && l.day === day)).length : 0;
  const total = (past ? habits.length : 0) + tasks.length;
  const done = habitsDone + tasks.filter((t) => t.done).length;
  return { total, done, ratio: total ? done / total : 0 };
}
