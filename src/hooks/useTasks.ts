import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Task } from '@/types/task';

const todayISO = () => new Date().toISOString().slice(0, 10);

function startOfWeek(d: Date) {
  // Monday-start week
  const day = (d.getDay() + 6) % 7;
  const start = new Date(d);
  start.setDate(d.getDate() - day);
  start.setHours(0, 0, 0, 0);
  return start;
}

function toISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Today's daily task list — add, toggle, refetch. */
export function useDailyTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('type', 'daily')
      .eq('date', todayISO())
      .order('created_at', { ascending: true });
    if (!error && data) setTasks(data as Task[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = useCallback(
    async (title: string) => {
      if (!title.trim()) return;
      const { error } = await supabase
        .from('tasks')
        .insert({ title: title.trim(), type: 'daily', date: todayISO(), done: false });
      if (!error) fetchTasks();
    },
    [fetchTasks]
  );

  const toggleTask = useCallback(
    async (id: string, done: boolean) => {
      // optimistic update
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !done } : t)));
      const { error } = await supabase.from('tasks').update({ done: !done }).eq('id', id);
      if (error) fetchTasks(); // revert on failure by refetching
    },
    [fetchTasks]
  );

  return { tasks, loading, addTask, toggleTask, refetch: fetchTasks };
}

/** Completion ratio (0-1) per day for the current Mon-Sun week. */
export function useWeekCompletion() {
  const [ratios, setRatios] = useState<number[]>(Array(7).fill(0));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const start = startOfWeek(new Date());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      const { data, error } = await supabase
        .from('tasks')
        .select('date, done')
        .eq('type', 'daily')
        .gte('date', toISO(start))
        .lte('date', toISO(end));

      if (!error && data) {
        const byDay: Record<string, { done: number; total: number }> = {};
        for (let i = 0; i < 7; i++) {
          const d = new Date(start);
          d.setDate(start.getDate() + i);
          byDay[toISO(d)] = { done: 0, total: 0 };
        }
        data.forEach((row: { date: string; done: boolean }) => {
          if (!byDay[row.date]) return;
          byDay[row.date].total += 1;
          if (row.done) byDay[row.date].done += 1;
        });
        const result = Object.values(byDay).map((v) => (v.total ? v.done / v.total : 0));
        setRatios(result);
      }
      setLoading(false);
    })();
  }, []);

  return { ratios, loading };
}

/** Completion ratio per day for the last 28 days, oldest first, plus current streak. */
export function useMonthCompletion() {
  const [ratios, setRatios] = useState<number[]>(Array(28).fill(0));
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 27);

      const { data, error } = await supabase
        .from('tasks')
        .select('date, done')
        .eq('type', 'daily')
        .gte('date', toISO(start))
        .lte('date', toISO(end));

      if (!error && data) {
        const byDay: Record<string, { done: number; total: number }> = {};
        for (let i = 0; i < 28; i++) {
          const d = new Date(start);
          d.setDate(start.getDate() + i);
          byDay[toISO(d)] = { done: 0, total: 0 };
        }
        data.forEach((row: { date: string; done: boolean }) => {
          if (!byDay[row.date]) return;
          byDay[row.date].total += 1;
          if (row.done) byDay[row.date].done += 1;
        });
        const days = Object.values(byDay);
        setRatios(days.map((v) => (v.total ? v.done / v.total : 0)));

        // streak: consecutive fully-completed days counting back from today
        let s = 0;
        for (let i = days.length - 1; i >= 0; i--) {
          if (days[i].total > 0 && days[i].done === days[i].total) s += 1;
          else break;
        }
        setStreak(s);
      }
      setLoading(false);
    })();
  }, []);

  return { ratios, streak, loading };
}
