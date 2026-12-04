import { Task } from './types';

const STORAGE_KEY = 'team-board-structured-tasks-v1';

const DEFAULT_TASKS: Task[] = [
  {
    id: 'seed-1',
    title: 'Write PRD draft',
    assignee: 'Lan',
    createdAt: new Date().toISOString().slice(0, 10),
    status: 'todo',
  },
];

export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TASKS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TASKS;
    return parsed.filter(
      (item): item is Task =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Task).id === 'string' &&
        typeof (item as Task).title === 'string' &&
        typeof (item as Task).createdAt === 'string' &&
        ((item as Task).status === 'todo' ||
          (item as Task).status === 'doing' ||
          (item as Task).status === 'done')
    );
  } catch {
    return DEFAULT_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
