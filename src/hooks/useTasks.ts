import { useCallback, useEffect, useState } from 'react';
import { getTasks, createTask, updateTask, subscribe } from '@/lib/storage';
import { getSettings, subscribeSettings } from '@/lib/settings';
import { addDays, startOfWeek, todayLocalISO, toLocalISO } from '@/lib/date';
import type { Task, TaskType } from '@/types/task';

/** Today's daily task list — add, toggle, refetch. Rolls overdue unfinished tasks
 *  into today's view when that setting is on (they keep their original date). */
export function useDailyTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const [all, settings] = await Promise.all([getTasks(), getSettings()]);
    const today = todayLocalISO();
    const todays = all.filter((t) => t.type === 'daily' && t.date === today);
    const overdue = settings.rollOverUnfinished
      ? all.filter((t) => t.type === 'daily' && t.date < today && !t.done)
      : [];
    const filtered = [...overdue, ...todays].sort((a, b) => a.created_at.localeCompare(b.created_at));
    setTasks(filtered);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
    const unsubTasks = subscribe(fetchTasks);
    const unsubSettings = subscribeSettings(fetchTasks);
    return () => {
      unsubTasks();
      unsubSettings();
    };
  }, [fetchTasks]);

  const addTask = useCallback(async (title: string) => {
    if (!title.trim()) return;
    await createTask({ title, type: 'daily', date: todayLocalISO() });
  }, []);

  const toggleTask = useCallback(async (id: string, done: boolean) => {
    // optimistic update
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !done } : t)));
    await updateTask(id, { done: !done });
  }, []);

  return { tasks, loading, addTask, toggleTask, refetch: fetchTasks };
}

/** All tasks of a given type (weekly/monthly are not date-scoped) — add, toggle, refetch. */
export function useTasksByType(type: TaskType) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const all = await getTasks();
    const filtered = all
      .filter((t) => t.type === type)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    setTasks(filtered);
    setLoading(false);
  }, [type]);

  useEffect(() => {
    fetchTasks();
    return subscribe(fetchTasks);
  }, [fetchTasks]);

  const addTask = useCallback(
    async (title: string) => {
      if (!title.trim()) return;
      await createTask({ title, type, date: todayLocalISO() });
    },
    [type]
  );

  const toggleTask = useCallback(async (id: string, done: boolean) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !done } : t)));
    await updateTask(id, { done: !done });
  }, []);

  return { tasks, loading, addTask, toggleTask, refetch: fetchTasks };
}

/** Completion ratio (0-1) and task list per day for the current Mon-Sun week. */
export function useWeekCompletion() {
  const [ratios, setRatios] = useState<number[]>(Array(7).fill(0));
  const [dates, setDates] = useState<string[]>(Array(7).fill(''));
  const [loading, setLoading] = useState(true);

  const compute = useCallback(async () => {
    setLoading(true);
    const start = startOfWeek(new Date());
    const dayDates = Array.from({ length: 7 }, (_, i) => toLocalISO(addDays(start, i)));
    const startStr = dayDates[0];
    const endStr = dayDates[6];

    const all = await getTasks();
    const rows = all.filter((t) => t.type === 'daily' && t.date >= startStr && t.date <= endStr);

    const byDay: Record<string, { done: number; total: number }> = {};
    dayDates.forEach((iso) => {
      byDay[iso] = { done: 0, total: 0 };
    });
    rows.forEach((row) => {
      if (!byDay[row.date]) return;
      byDay[row.date].total += 1;
      if (row.done) byDay[row.date].done += 1;
    });
    setDates(dayDates);
    setRatios(dayDates.map((iso) => (byDay[iso].total ? byDay[iso].done / byDay[iso].total : 0)));
    setLoading(false);
  }, []);

  useEffect(() => {
    compute();
    return subscribe(compute);
  }, [compute]);

  return { ratios, dates, loading };
}

/** Completion ratio per day for the last 28 days (oldest first), plus current streak. */
export function useMonthCompletion() {
  const [ratios, setRatios] = useState<number[]>(Array(28).fill(0));
  const [dates, setDates] = useState<string[]>(Array(28).fill(''));
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const compute = useCallback(async () => {
    setLoading(true);
    const today = new Date();
    const start = addDays(today, -27);
    const dayDates = Array.from({ length: 28 }, (_, i) => toLocalISO(addDays(start, i)));
    const startStr = dayDates[0];
    const endStr = dayDates[27];

    const all = await getTasks();
    const rows = all.filter((t) => t.type === 'daily' && t.date >= startStr && t.date <= endStr);

    const byDay: Record<string, { done: number; total: number }> = {};
    dayDates.forEach((iso) => {
      byDay[iso] = { done: 0, total: 0 };
    });
    rows.forEach((row) => {
      if (!byDay[row.date]) return;
      byDay[row.date].total += 1;
      if (row.done) byDay[row.date].done += 1;
    });
    const days = dayDates.map((iso) => byDay[iso]);
    setDates(dayDates);
    setRatios(days.map((v) => (v.total ? v.done / v.total : 0)));

    // Streak: consecutive fully-completed days counting back from today.
    // Today with no tasks yet is neutral (doesn't break a streak in progress);
    // any past day with no tasks, or an incomplete day, ends the streak.
    let s = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      const isToday = i === days.length - 1;
      if (days[i].total === 0) {
        if (isToday) continue;
        break;
      }
      if (days[i].done === days[i].total) s += 1;
      else break;
    }
    setStreak(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    compute();
    return subscribe(compute);
  }, [compute]);

  return { ratios, dates, streak, loading };
}

export interface DayDetail {
  date: string;
  tasks: Task[];
  done: number;
  total: number;
}

/** On-demand lookup of every daily task recorded for a specific date. */
export function useDayDetail(dateISO: string | null) {
  const [detail, setDetail] = useState<DayDetail | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!dateISO) {
      setDetail(null);
      return;
    }
    setLoading(true);
    const all = await getTasks();
    const tasks = all
      .filter((t) => t.type === 'daily' && t.date === dateISO)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    setDetail({
      date: dateISO,
      tasks,
      done: tasks.filter((t) => t.done).length,
      total: tasks.length,
    });
    setLoading(false);
  }, [dateISO]);

  useEffect(() => {
    fetchDetail();
    return subscribe(fetchDetail);
  }, [fetchDetail]);

  return { detail, loading };
}
