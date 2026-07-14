export type TaskType = 'daily' | 'weekly' | 'monthly';

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  date: string; // ISO date, e.g. 2026-07-14
  done: boolean;
  recurring: 'none' | 'daily' | 'weekdays' | null;
  created_at: string;
}

export type NewTask = Pick<Task, 'title' | 'type' | 'date'> & {
  recurring?: Task['recurring'];
};
