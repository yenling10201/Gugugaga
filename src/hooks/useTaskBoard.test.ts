import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_TASK_FILTER } from '../domain/taskOps';
import type { StorageLike } from '../storage/taskStorage';
import { useTaskBoard } from './useTaskBoard';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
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

describe('useTaskBoard hook', () => {
  it('supports adding, updating, and moving tasks across quadrants', () => {
    const storage = createMemoryStorage();
    const { result } = renderHook(() =>
      useTaskBoard(DEFAULT_TASK_FILTER, { storage, todayDate: '2026-12-23' }),
    );

    expect(result.current.isSampleData).toBe(true);
    expect(result.current.tasks).toHaveLength(4);

    let createdId = '';
    act(() => {
      const ignored = result.current.addTask({ title: '   ', quadrant: 'q1' });
      expect(ignored).toBeNull();

      const created = result.current.addTask({
        title: '撰寫 PR #2 單元測試',
        notes: '覆蓋日期與容錯邏輯',
        quadrant: 'q2',
        dueDate: '2026-12-24',
        tags: ['#開發', '測試'],
      });
      expect(created).not.toBeNull();
      createdId = created!.id;
    });

    expect(
      result.current.activeTasksByQuadrant.q2.some((t) => t.id === createdId),
    ).toBe(true);

    act(() => {
      result.current.updateTask(createdId, {
        title: '完成 PR #2 測試護欄',
        dueDate: '2026-12-23',
      });
      result.current.moveTask(createdId, 'q1');
    });

    const moved = result.current.activeTasksByQuadrant.q1.find(
      (t) => t.id === createdId,
    );
    expect(moved?.title).toBe('完成 PR #2 測試護欄');
    expect(moved?.dueDate).toBe('2026-12-23');
  });

  it('moves completed tasks to history immediately and supports undo + restore', () => {
    const storage = createMemoryStorage();
    const { result } = renderHook(() =>
      useTaskBoard(DEFAULT_TASK_FILTER, { storage, todayDate: '2026-12-23' }),
    );

    const targetId = result.current.activeTasksByQuadrant.q1[0]!.id;

    act(() => {
      result.current.completeTask(targetId);
    });

    expect(result.current.activeTasksByQuadrant.q1).toHaveLength(0);
    expect(result.current.completedTasks.map((t) => t.id)).toEqual([targetId]);
    expect(result.current.latestUndo?.message).toContain('已完成');

    // Undo brings task right back to active quadrant
    act(() => {
      result.current.undoLastAction();
    });
    expect(result.current.activeTasksByQuadrant.q1.map((t) => t.id)).toEqual([
      targetId,
    ]);
    expect(result.current.completedTasks).toHaveLength(0);
    expect(result.current.latestUndo).toBeNull();

    // Complete again, then explicitly restore from history
    act(() => {
      result.current.completeTask(targetId);
    });
    act(() => {
      result.current.restoreTask(targetId);
    });
    expect(result.current.activeTasksByQuadrant.q1.map((t) => t.id)).toEqual([
      targetId,
    ]);
    expect(result.current.completedTasks).toHaveLength(0);
  });

  it('supports deleting tasks and clearing completed history with undo', () => {
    const storage = createMemoryStorage();
    const { result } = renderHook(() =>
      useTaskBoard(DEFAULT_TASK_FILTER, { storage, todayDate: '2026-12-23' }),
    );

    const q4Id = result.current.activeTasksByQuadrant.q4[0]!.id;
    act(() => {
      result.current.deleteTask(q4Id);
    });
    expect(result.current.activeTasksByQuadrant.q4).toHaveLength(0);
    expect(result.current.latestUndo?.message).toContain('已刪除');

    act(() => {
      result.current.undoLastAction();
    });
    expect(result.current.activeTasksByQuadrant.q4).toHaveLength(1);

    // Complete one task and clear completed history
    const q3Id = result.current.activeTasksByQuadrant.q3[0]!.id;
    act(() => {
      result.current.completeTask(q3Id);
    });
    act(() => {
      result.current.clearCompleted();
    });
    expect(result.current.completedTasks).toHaveLength(0);

    act(() => {
      result.current.undoLastAction();
    });
    expect(result.current.completedTasks.map((t) => t.id)).toEqual([q3Id]);
  });

  it('clears sample tasks while keeping user-created tasks and stays cleared across remount', () => {
    const storage = createMemoryStorage();
    const { result, unmount } = renderHook(() =>
      useTaskBoard(DEFAULT_TASK_FILTER, { storage, todayDate: '2026-12-23' }),
    );

    act(() => {
      result.current.addTask({
        title: '使用者自建任務',
        quadrant: 'q1',
      });
    });

    act(() => {
      result.current.clearSampleData();
    });

    expect(result.current.isSampleData).toBe(false);
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0]?.title).toBe('使用者自建任務');

    // Delete the remaining task and remount: board must stay empty (not re-seeded)
    act(() => {
      result.current.deleteTask(result.current.tasks[0]!.id);
    });
    unmount();

    const remounted = renderHook(() =>
      useTaskBoard(DEFAULT_TASK_FILTER, { storage, todayDate: '2026-12-23' }),
    );
    expect(remounted.result.current.isSampleData).toBe(false);
    expect(remounted.result.current.tasks).toEqual([]);
  });
});
