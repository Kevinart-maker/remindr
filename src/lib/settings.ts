import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Settings {
  morningReminderTime: string; // "HH:mm", 24h
  eveningRecapTime: string; // "HH:mm", 24h
  rollOverUnfinished: boolean;
  notificationsEnabled: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  morningReminderTime: '09:00',
  eveningRecapTime: '20:00',
  rollOverUnfinished: true,
  notificationsEnabled: true,
};

const STORAGE_KEY = '@remindr/settings';

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

export function subscribeSettings(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function getSettings(): Promise<Settings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  notify();
  return next;
}

/** "HH:mm" -> { hour, minute } */
export function parseTime(time: string): { hour: number; minute: number } {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
}

/** "HH:mm" (24h) -> "9:00 AM" */
export function formatTime12h(time: string): string {
  const { hour, minute } = parseTime(time);
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${period}`;
}
