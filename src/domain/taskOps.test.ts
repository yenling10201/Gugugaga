import { describe, expect, it } from 'vitest';
import {
  collectAllTags,
  computeBoardStats,
  DEFAULT_TASK_FILTER,
  getCompletedTasks,
  groupActiveTasksByQuadrant,
  normalizeTags,
  parseTagsInput,
} from './taskOps';
import type { Task } from './types';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't-1',
    title: '預設任務',
    notes: '',
    quadrant: 'q1',
    dueDate: null,
    tags: [],
    status: 'active',
    createdAt: '2026-12-20T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}

describe('taskOps domain logic', () => {
  it('normalizes and parses tags with commas, spaces, hash prefixes, and deduplication', () => {
    expect(normalizeTags([' #工作 ', '工作', 'Dev', 'dev', '', '###'])).toEqual([
      '工作',
      'Dev',
    ]);
    expect(parseTagsInput('#工作，個人,  專案  #工作')).toEqual([
      '工作',
      '個人',
      '專案',
    ]);
  });

  it('groups active tasks by quadrant and sorts by dueDate ascending with null last', () => {
    const tasks: Task[] = [
      makeTask({
        id: 'no-due-later',
        quadrant: 'q1',
        dueDate: null,
        createdAt: '2026-12-21T09:00:00.000Z',
      }),
      makeTask({
        id: 'due-later',
        quadrant: 'q1',
        dueDate: '2026-12-28',
      }),
      makeTask({
        id: 'due-sooner',
        quadrant: 'q1',
        dueDate: '2026-12-24',
      }),
      makeTask({
        id: 'no-due-earlier',
        quadrant: 'q1',
        dueDate: null,
        createdAt: '2026-12-19T09:00:00.000Z',
      }),
      makeTask({
        id: 'completed-task',
        quadrant: 'q1',
        status: 'completed',
        completedAt: '2026-12-22T10:00:00.000Z',
      }),
    ];

    const grouped = groupActiveTasksByQuadrant(
      tasks,
      DEFAULT_TASK_FILTER,
      '2026-12-23',
    );
    expect(grouped.q1.map((t) => t.id)).toEqual([
      'due-sooner',
      'due-later',
      'no-due-earlier',
      'no-due-later',
    ]);
    expect(grouped.q2).toEqual([]);
  });

  it('filters tasks by keyword, tag, and due status combinations', () => {
    const today = '2026-12-23';
    const tasks: Task[] = [
      makeTask({
        id: 'overdue-work',
        title: '修正登入錯誤',
        notes: '檢查 OAuth callback',
        quadrant: 'q1',
        dueDate: '2026-12-22',
        tags: ['工作', 'Bug'],
      }),
      makeTask({
        id: 'soon-personal',
        title: '預約牙醫',
        quadrant: 'q2',
        dueDate: '2026-12-25',
        tags: ['生活'],
      }),
      makeTask({
        id: 'no-due-work',
        title: '整理架構筆記',
        quadrant: 'q2',
        dueDate: null,
        tags: ['工作'],
      }),
    ];

    const byKeyword = groupActiveTasksByQuadrant(
      tasks,
      { query: 'oauth', tag: null, due: 'all' },
      today,
    );
    expect(byKeyword.q1.map((t) => t.id)).toEqual(['overdue-work']);
    expect(byKeyword.q2).toEqual([]);

    const byTagAndDue = groupActiveTasksByQuadrant(
      tasks,
      { query: '', tag: '工作', due: 'has-due' },
      today,
    );
    expect(byTagAndDue.q1.map((t) => t.id)).toEqual(['overdue-work']);
    expect(byTagAndDue.q2).toEqual([]);

    const byDueSoon = groupActiveTasksByQuadrant(
      tasks,
      { query: '', tag: null, due: 'due-soon' },
      today,
    );
    expect(byDueSoon.q2.map((t) => t.id)).toEqual(['soon-personal']);
  });

  it('returns completed tasks ordered by most recently completed first', () => {
    const tasks: Task[] = [
      makeTask({
        id: 'c1',
        status: 'completed',
        completedAt: '2026-12-21T08:00:00.000Z',
      }),
      makeTask({
        id: 'c2',
        status: 'completed',
        completedAt: '2026-12-23T11:30:00.000Z',
      }),
      makeTask({ id: 'a1', status: 'active' }),
    ];

    expect(getCompletedTasks(tasks).map((t) => t.id)).toEqual(['c2', 'c1']);
  });

  it('collects unique active tags and computes board statistics safely', () => {
    const today = '2026-12-23';
    const tasks: Task[] = [
      makeTask({
        id: '1',
        quadrant: 'q1',
        dueDate: '2026-12-22',
        tags: ['工作', '緊急'],
      }),
      makeTask({
        id: '2',
        quadrant: 'q2',
        dueDate: '2026-12-24',
        tags: ['工作', '成長'],
      }),
      makeTask({
        id: '3',
        quadrant: 'q2',
        dueDate: '2026-12-30',
        tags: ['成長'],
      }),
      makeTask({
        id: '4',
        quadrant: 'q3',
        status: 'completed',
        completedAt: '2026-12-23T09:00:00.000Z',
        tags: ['封存標籤'],
      }),
    ];

    expect(collectAllTags(tasks)).toEqual(['工作', '成長', '緊急']);

    const stats = computeBoardStats(tasks, today);
    expect(stats.totalActive).toBe(3);
    expect(stats.totalCompleted).toBe(1);
    expect(stats.totalTasks).toBe(4);
    expect(stats.completionRatePercent).toBe(25);
    expect(stats.overdueCount).toBe(1);
    expect(stats.dueSoonCount).toBe(1);
    expect(stats.byQuadrant.q1).toEqual({
      quadrant: 'q1',
      activeCount: 1,
      sharePercent: 33,
    });
    expect(stats.byQuadrant.q2).toEqual({
      quadrant: 'q2',
      activeCount: 2,
      sharePercent: 67,
    });

    const emptyStats = computeBoardStats([], today);
    expect(emptyStats.completionRatePercent).toBe(0);
    expect(emptyStats.byQuadrant.q1.sharePercent).toBe(0);
  });
});
