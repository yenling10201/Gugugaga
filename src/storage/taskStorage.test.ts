import { describe, expect, it } from 'vitest';
import {
  BOARD_STORAGE_KEY,
  createEmptyBoardState,
  loadBoardState,
  saveBoardState,
  type StorageLike,
} from './taskStorage';
import { loadTheme, saveTheme, THEME_STORAGE_KEY } from './themeStorage';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('taskStorage adapter', () => {
  it('seeds 4 sample tasks on first visit and persists initialized state', () => {
    const storage = createMemoryStorage();
    const state = loadBoardState(storage, '2026-12-23');

    expect(state.version).toBe(1);
    expect(state.initialized).toBe(true);
    expect(state.isSampleData).toBe(true);
    expect(state.tasks).toHaveLength(4);
    expect(new Set(state.tasks.map((t) => t.quadrant))).toEqual(
      new Set(['q1', 'q2', 'q3', 'q4']),
    );
    expect(storage.getItem(BOARD_STORAGE_KEY)).not.toBeNull();
  });

  it('does NOT re-seed sample tasks when user has cleared all tasks', () => {
    const storage = createMemoryStorage();
    saveBoardState(createEmptyBoardState(), storage);

    const reloaded = loadBoardState(storage, '2026-12-23');
    expect(reloaded.initialized).toBe(true);
    expect(reloaded.isSampleData).toBe(false);
    expect(reloaded.tasks).toEqual([]);
  });

  it('recovers gracefully from corrupt JSON or incompatible schema version', () => {
    const corruptStorage = createMemoryStorage({
      [BOARD_STORAGE_KEY]: '{not valid json!!!',
    });
    const recovered = loadBoardState(corruptStorage, '2026-12-23');
    expect(recovered).toEqual(createEmptyBoardState());

    const wrongVersionStorage = createMemoryStorage({
      [BOARD_STORAGE_KEY]: JSON.stringify({ version: 99, tasks: [] }),
    });
    expect(loadBoardState(wrongVersionStorage, '2026-12-23')).toEqual(
      createEmptyBoardState(),
    );
  });

  it('sanitizes partially malformed task entries without crashing', () => {
    const storage = createMemoryStorage({
      [BOARD_STORAGE_KEY]: JSON.stringify({
        version: 1,
        initialized: true,
        isSampleData: false,
        tasks: [
          {
            id: 'valid-1',
            title: '  正常任務  ',
            notes: '說明',
            quadrant: 'q2',
            dueDate: '2026-02-30', // invalid calendar date -> sanitized to null
            tags: [' #工作 ', '工作', 123],
            status: 'active',
            createdAt: '2026-12-20T00:00:00.000Z',
            updatedAt: '2026-12-20T00:00:00.000Z',
            completedAt: null,
          },
          {
            id: 'bad-quadrant',
            title: '無效象限',
            quadrant: 'q9',
          },
          {
            id: 'empty-title',
            title: '   ',
            quadrant: 'q1',
          },
          null,
        ],
      }),
    });

    const loaded = loadBoardState(storage, '2026-12-23');
    expect(loaded.tasks).toHaveLength(1);
    expect(loaded.tasks[0]).toMatchObject({
      id: 'valid-1',
      title: '正常任務',
      quadrant: 'q2',
      dueDate: null,
      tags: ['工作'],
      status: 'active',
    });
  });

  it('handles storage write errors (e.g. QuotaExceededError) safely', () => {
    const failingStorage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    };

    expect(saveBoardState(createEmptyBoardState(), failingStorage)).toBe(false);
  });
});

describe('themeStorage adapter', () => {
  it('loads saved preference and falls back to system preference when absent', () => {
    const storage = createMemoryStorage();
    expect(loadTheme(storage, true)).toBe('dark');
    expect(loadTheme(storage, false)).toBe('light');

    saveTheme('dark', storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(loadTheme(storage, false)).toBe('dark');
  });
});
