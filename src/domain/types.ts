export type QuadrantId = 'q1' | 'q2' | 'q3' | 'q4';

export type TaskStatus = 'active' | 'completed';

export type DueStatus = 'overdue' | 'due-soon' | 'upcoming' | 'none';

export type DueFilterValue = 'all' | 'overdue' | 'due-soon' | 'has-due';

export interface Task {
  id: string;
  title: string;
  notes: string;
  quadrant: QuadrantId;
  /** Local calendar date string in YYYY-MM-DD format, or null if no deadline. */
  dueDate: string | null;
  tags: string[];
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface TaskDraft {
  title: string;
  notes?: string;
  quadrant: QuadrantId;
  dueDate?: string | null;
  tags?: string[];
}

export interface TaskFilter {
  query: string;
  tag: string | null;
  due: DueFilterValue;
}

export interface QuadrantMeta {
  id: QuadrantId;
  code: string;
  title: string;
  actionLabel: string;
  description: string;
  urgencyLabel: string;
  importanceLabel: string;
}

export interface QuadrantStat {
  quadrant: QuadrantId;
  activeCount: number;
  sharePercent: number;
}

export interface BoardStats {
  totalActive: number;
  totalCompleted: number;
  totalTasks: number;
  completionRatePercent: number;
  overdueCount: number;
  dueSoonCount: number;
  byQuadrant: Record<QuadrantId, QuadrantStat>;
}

export interface PersistedBoardState {
  version: 1;
  initialized: boolean;
  isSampleData: boolean;
  tasks: Task[];
}

export interface UndoEntry {
  id: string;
  message: string;
  previousState: PersistedBoardState;
}
