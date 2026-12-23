import { getTodayLocalDate, isValidDateString } from '../domain/dueDate';
import { isQuadrantId } from '../domain/quadrants';
import { createSampleTasks } from '../domain/seed';
import { normalizeTags } from '../domain/taskOps';
import type { PersistedBoardState, Task, TaskStatus } from '../domain/types';

export const BOARD_STORAGE_KEY = 'gugugaga.board.v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return value === 'active' || value === 'completed';
}

export function sanitizeTask(raw: unknown): Task | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!id || !title || !isQuadrantId(raw.quadrant)) {
    return null;
  }

  const notes = typeof raw.notes === 'string' ? raw.notes : '';
  const dueDate = isValidDateString(raw.dueDate) ? raw.dueDate : null;
  const rawTags = Array.isArray(raw.tags)
    ? raw.tags.filter((item): item is string => typeof item === 'string')
    : [];
  const status: TaskStatus = isTaskStatus(raw.status) ? raw.status : 'active';

  const fallbackIso = new Date().toISOString();
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.length > 0
      ? raw.createdAt
      : fallbackIso;
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt.length > 0
      ? raw.updatedAt
      : createdAt;
  const completedAt =
    status === 'completed'
      ? typeof raw.completedAt === 'string' && raw.completedAt.length > 0
        ? raw.completedAt
        : updatedAt
      : null;

  return {
    id,
    title,
    notes,
    quadrant: raw.quadrant,
    dueDate,
    tags: normalizeTags(rawTags),
    status,
    createdAt,
    updatedAt,
    completedAt,
  };
}

export function createInitialBoardState(
  todayDate: string = getTodayLocalDate(),
): PersistedBoardState {
  return {
    version: 1,
    initialized: true,
    isSampleData: true,
    tasks: createSampleTasks(todayDate),
  };
}

export function createEmptyBoardState(): PersistedBoardState {
  return {
    version: 1,
    initialized: true,
    isSampleData: false,
    tasks: [],
  };
}

export function loadBoardState(
  storage: StorageLike | null = getDefaultStorage(),
  todayDate: string = getTodayLocalDate(),
): PersistedBoardState {
  if (!storage) {
    return createInitialBoardState(todayDate);
  }

  let rawJson: string | null;
  try {
    rawJson = storage.getItem(BOARD_STORAGE_KEY);
  } catch {
    return createInitialBoardState(todayDate);
  }

  if (rawJson === null) {
    const initial = createInitialBoardState(todayDate);
    saveBoardState(initial, storage);
    return initial;
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isRecord(parsed) || parsed.version !== 1) {
      return createEmptyBoardState();
    }

    const initialized = parsed.initialized === true;
    const rawTasks = Array.isArray(parsed.tasks) ? parsed.tasks : null;
    if (!rawTasks) {
      return createEmptyBoardState();
    }

    if (!initialized && rawTasks.length === 0) {
      const initial = createInitialBoardState(todayDate);
      saveBoardState(initial, storage);
      return initial;
    }

    const tasks = rawTasks
      .map(sanitizeTask)
      .filter((task): task is Task => task !== null);

    return {
      version: 1,
      initialized: true,
      isSampleData: parsed.isSampleData === true && tasks.length > 0,
      tasks,
    };
  } catch {
    return createEmptyBoardState();
  }
}

export function saveBoardState(
  state: PersistedBoardState,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(BOARD_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
