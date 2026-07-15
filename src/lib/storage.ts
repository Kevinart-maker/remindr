import AsyncStorage from '@react-native-async-storage/async-storage';
import { requestWidgetUpdate } from 'react-native-android-widget';
import type { NewTask, Task } from '@/types/task';
import { buildRemindrWidgetTree } from '@/widgets/RemindrWidget';

const STORAGE_KEY = '@remindr/tasks';
const WIDGET_NAME = 'DailyTasks';

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

/** Subscribe to task changes made anywhere in the app. Returns an unsubscribe fn. */
export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

async function readAll(): Promise<Task[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Task[];
  } catch {
    return [];
  }
}

async function writeAll(tasks: Task[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  notify();
  requestWidgetUpdate({
    widgetName: WIDGET_NAME,
    renderWidget: (info) => buildRemindrWidgetTree(tasks, info),
  }).catch(() => {});
}

export async function getTasks(): Promise<Task[]> {
  return readAll();
}

export async function createTask(input: NewTask): Promise<Task> {
  const tasks = await readAll();
  const task: Task = {
    id: makeId(),
    title: input.title.trim(),
    type: input.type,
    date: input.date,
    done: false,
    recurring: input.recurring ?? 'none',
    created_at: new Date().toISOString(),
  };
  await writeAll([...tasks, task]);
  return task;
}

export async function updateTask(id: string, patch: Partial<Task>): Promise<void> {
  const tasks = await readAll();
  await writeAll(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)));
}

export async function deleteTask(id: string): Promise<void> {
  const tasks = await readAll();
  await writeAll(tasks.filter((t) => t.id !== id));
}

/** Removes every task (any type) marked done. Returns how many were removed. */
export async function clearCompletedTasks(): Promise<number> {
  const tasks = await readAll();
  const remaining = tasks.filter((t) => !t.done);
  await writeAll(remaining);
  return tasks.length - remaining.length;
}
