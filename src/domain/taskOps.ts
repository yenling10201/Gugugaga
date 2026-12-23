import { getDueStatus, getTodayLocalDate } from './dueDate';
import { QUADRANT_IDS } from './quadrants';
import type { BoardStats, QuadrantId, QuadrantStat, Task, TaskFilter } from './types';

export const DEFAULT_TASK_FILTER: TaskFilter = {
  query: '',
  tag: null,
  due: 'all',
};

export function normalizeTags(rawTags: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of rawTags) {
    const cleaned = raw.trim().replace(/^#+/, '').trim();
    if (!cleaned) {
      continue;
    }
    const key = cleaned.toLocaleLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    normalized.push(cleaned);
  }

  return normalized;
}

export function parseTagsInput(input: string): string[] {
  return normalizeTags(input.split(/[,，\s]+/));
}

/**
 * Sorts active tasks within a quadrant:
 * 1. Tasks with a dueDate come before tasks without a dueDate.
 * 2. Earlier dueDate (lexicographical YYYY-MM-DD) comes first.
 * 3. Tie-breaker: earlier createdAt first, then id for deterministic order.
 */
export function compareActiveTasks(a: Task, b: Task): number {
  if (a.dueDate && b.dueDate) {
    const dueCmp = a.dueDate.localeCompare(b.dueDate);
    if (dueCmp !== 0) {
      return dueCmp;
    }
  } else if (a.dueDate && !b.dueDate) {
    return -1;
  } else if (!a.dueDate && b.dueDate) {
    return 1;
  }

  const createdCmp = a.createdAt.localeCompare(b.createdAt);
  if (createdCmp !== 0) {
    return createdCmp;
  }
  return a.id.localeCompare(b.id);
}

/**
 * Sorts completed tasks with most recently completed first.
 */
export function compareCompletedTasks(a: Task, b: Task): number {
  const aTime = a.completedAt ?? a.updatedAt;
  const bTime = b.completedAt ?? b.updatedAt;
  const cmp = bTime.localeCompare(aTime);
  if (cmp !== 0) {
    return cmp;
  }
  return a.id.localeCompare(b.id);
}

export function matchesFilter(
  task: Task,
  filter: TaskFilter,
  todayDate: string = getTodayLocalDate(),
): boolean {
  const query = filter.query.trim().toLocaleLowerCase();
  if (query) {
    const haystack = [task.title, task.notes, ...task.tags]
      .join(' ')
      .toLocaleLowerCase();
    if (!haystack.includes(query)) {
      return false;
    }
  }

  if (filter.tag) {
    const targetTag = filter.tag.toLocaleLowerCase();
    const hasTag = task.tags.some((t) => t.toLocaleLowerCase() === targetTag);
    if (!hasTag) {
      return false;
    }
  }

  if (filter.due !== 'all') {
    const dueStatus = getDueStatus(task.dueDate, todayDate);
    if (filter.due === 'overdue' && dueStatus !== 'overdue') {
      return false;
    }
    if (filter.due === 'due-soon' && dueStatus !== 'due-soon') {
      return false;
    }
    if (filter.due === 'has-due' && dueStatus === 'none') {
      return false;
    }
  }

  return true;
}

export function groupActiveTasksByQuadrant(
  tasks: readonly Task[],
  filter: TaskFilter = DEFAULT_TASK_FILTER,
  todayDate: string = getTodayLocalDate(),
): Record<QuadrantId, Task[]> {
  const grouped: Record<QuadrantId, Task[]> = {
    q1: [],
    q2: [],
    q3: [],
    q4: [],
  };

  for (const task of tasks) {
    if (task.status !== 'active') {
      continue;
    }
    if (!matchesFilter(task, filter, todayDate)) {
      continue;
    }
    grouped[task.quadrant].push(task);
  }

  for (const quadrantId of QUADRANT_IDS) {
    grouped[quadrantId].sort(compareActiveTasks);
  }

  return grouped;
}

export function getCompletedTasks(tasks: readonly Task[]): Task[] {
  return tasks
    .filter((task) => task.status === 'completed')
    .sort(compareCompletedTasks);
}

export function collectAllTags(tasks: readonly Task[]): string[] {
  const seen = new Map<string, string>();
  for (const task of tasks) {
    if (task.status !== 'active') {
      continue;
    }
    for (const tag of task.tags) {
      const key = tag.toLocaleLowerCase();
      if (!seen.has(key)) {
        seen.set(key, tag);
      }
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
}

export function computeBoardStats(
  tasks: readonly Task[],
  todayDate: string = getTodayLocalDate(),
): BoardStats {
  const activeCounts: Record<QuadrantId, number> = {
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
  };

  let totalActive = 0;
  let totalCompleted = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      totalCompleted += 1;
      continue;
    }
    totalActive += 1;
    activeCounts[task.quadrant] += 1;

    const dueStatus = getDueStatus(task.dueDate, todayDate);
    if (dueStatus === 'overdue') {
      overdueCount += 1;
    } else if (dueStatus === 'due-soon') {
      dueSoonCount += 1;
    }
  }

  const totalTasks = totalActive + totalCompleted;
  const completionRatePercent =
    totalTasks === 0 ? 0 : Math.round((totalCompleted / totalTasks) * 100);

  const byQuadrant = {} as Record<QuadrantId, QuadrantStat>;
  for (const quadrantId of QUADRANT_IDS) {
    const count = activeCounts[quadrantId];
    byQuadrant[quadrantId] = {
      quadrant: quadrantId,
      activeCount: count,
      sharePercent:
        totalActive === 0 ? 0 : Math.round((count / totalActive) * 100),
    };
  }

  return {
    totalActive,
    totalCompleted,
    totalTasks,
    completionRatePercent,
    overdueCount,
    dueSoonCount,
    byQuadrant,
  };
}
