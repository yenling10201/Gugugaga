import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { getTodayLocalDate, isValidDateString } from '../domain/dueDate';
import {
  collectAllTags,
  computeBoardStats,
  DEFAULT_TASK_FILTER,
  getCompletedTasks,
  groupActiveTasksByQuadrant,
  normalizeTags,
} from '../domain/taskOps';
import type {
  PersistedBoardState,
  QuadrantId,
  Task,
  TaskDraft,
  TaskFilter,
  UndoEntry,
} from '../domain/types';
import {
  loadBoardState,
  saveBoardState,
  type StorageLike,
} from '../storage/taskStorage';

const MAX_UNDO_ENTRIES = 10;

interface BoardReducerState {
  board: PersistedBoardState;
  undoStack: UndoEntry[];
}

type BoardAction =
  | { type: 'ADD_TASK'; payload: { task: Task } }
  | {
      type: 'UPDATE_TASK';
      payload: {
        id: string;
        draft: Partial<TaskDraft>;
        nowIso: string;
      };
    }
  | {
      type: 'MOVE_TASK';
      payload: { id: string; quadrant: QuadrantId; nowIso: string };
    }
  | { type: 'COMPLETE_TASK'; payload: { id: string; nowIso: string; undoId: string } }
  | { type: 'RESTORE_TASK'; payload: { id: string; nowIso: string } }
  | { type: 'DELETE_TASK'; payload: { id: string; undoId: string } }
  | { type: 'CLEAR_COMPLETED'; payload: { undoId: string } }
  | { type: 'CLEAR_SAMPLE_DATA'; payload: { undoId: string } }
  | { type: 'UNDO' }
  | { type: 'DISMISS_UNDO' };

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function pushUndo(
  stack: readonly UndoEntry[],
  entry: UndoEntry,
): UndoEntry[] {
  return [...stack.slice(-(MAX_UNDO_ENTRIES - 1)), entry];
}

function hasRemainingSampleTasks(tasks: readonly Task[]): boolean {
  return tasks.some((task) => task.id.startsWith('sample-'));
}

export function boardReducer(
  state: BoardReducerState,
  action: BoardAction,
): BoardReducerState {
  switch (action.type) {
    case 'ADD_TASK': {
      return {
        ...state,
        board: {
          ...state.board,
          initialized: true,
          tasks: [action.payload.task, ...state.board.tasks],
        },
      };
    }

    case 'UPDATE_TASK': {
      const { id, draft, nowIso } = action.payload;
      let changed = false;

      const tasks = state.board.tasks.map((task) => {
        if (task.id !== id) {
          return task;
        }
        const nextTitle =
          draft.title !== undefined ? draft.title.trim() : task.title;
        if (!nextTitle) {
          return task;
        }
        changed = true;
        return {
          ...task,
          title: nextTitle,
          notes: draft.notes !== undefined ? draft.notes.trim() : task.notes,
          quadrant: draft.quadrant ?? task.quadrant,
          dueDate:
            draft.dueDate !== undefined
              ? isValidDateString(draft.dueDate)
                ? draft.dueDate
                : null
              : task.dueDate,
          tags:
            draft.tags !== undefined ? normalizeTags(draft.tags) : task.tags,
          updatedAt: nowIso,
        };
      });

      if (!changed) {
        return state;
      }

      return {
        ...state,
        board: {
          ...state.board,
          tasks,
        },
      };
    }

    case 'MOVE_TASK': {
      const { id, quadrant, nowIso } = action.payload;
      const target = state.board.tasks.find((task) => task.id === id);
      if (!target || target.quadrant === quadrant) {
        return state;
      }

      const tasks = state.board.tasks.map((task) =>
        task.id === id
          ? { ...task, quadrant, updatedAt: nowIso }
          : task,
      );

      return {
        ...state,
        board: {
          ...state.board,
          tasks,
        },
      };
    }

    case 'COMPLETE_TASK': {
      const { id, nowIso, undoId } = action.payload;
      const target = state.board.tasks.find((task) => task.id === id);
      if (!target || target.status === 'completed') {
        return state;
      }

      const tasks = state.board.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status: 'completed' as const,
              updatedAt: nowIso,
              completedAt: nowIso,
            }
          : task,
      );

      return {
        board: {
          ...state.board,
          tasks,
        },
        undoStack: pushUndo(state.undoStack, {
          id: undoId,
          message: `已完成「${target.title}」`,
          previousState: state.board,
        }),
      };
    }

    case 'RESTORE_TASK': {
      const { id, nowIso } = action.payload;
      const target = state.board.tasks.find((task) => task.id === id);
      if (!target || target.status === 'active') {
        return state;
      }

      const tasks = state.board.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status: 'active' as const,
              updatedAt: nowIso,
              completedAt: null,
            }
          : task,
      );

      return {
        ...state,
        board: {
          ...state.board,
          tasks,
        },
      };
    }

    case 'DELETE_TASK': {
      const { id, undoId } = action.payload;
      const target = state.board.tasks.find((task) => task.id === id);
      if (!target) {
        return state;
      }

      const tasks = state.board.tasks.filter((task) => task.id !== id);
      return {
        board: {
          ...state.board,
          isSampleData: state.board.isSampleData && hasRemainingSampleTasks(tasks),
          tasks,
        },
        undoStack: pushUndo(state.undoStack, {
          id: undoId,
          message: `已刪除「${target.title}」`,
          previousState: state.board,
        }),
      };
    }

    case 'CLEAR_COMPLETED': {
      const completedCount = state.board.tasks.filter(
        (task) => task.status === 'completed',
      ).length;
      if (completedCount === 0) {
        return state;
      }

      const tasks = state.board.tasks.filter(
        (task) => task.status !== 'completed',
      );
      return {
        board: {
          ...state.board,
          isSampleData: state.board.isSampleData && hasRemainingSampleTasks(tasks),
          tasks,
        },
        undoStack: pushUndo(state.undoStack, {
          id: action.payload.undoId,
          message: `已清空 ${completedCount} 筆已完成任務`,
          previousState: state.board,
        }),
      };
    }

    case 'CLEAR_SAMPLE_DATA': {
      const remaining = state.board.tasks.filter(
        (task) => !task.id.startsWith('sample-'),
      );
      const removedCount = state.board.tasks.length - remaining.length;

      if (removedCount === 0 && !state.board.isSampleData) {
        return state;
      }

      return {
        board: {
          version: 1,
          initialized: true,
          isSampleData: false,
          tasks: remaining,
        },
        undoStack:
          removedCount > 0
            ? pushUndo(state.undoStack, {
                id: action.payload.undoId,
                message: '已清空範例任務',
                previousState: state.board,
              })
            : state.undoStack,
      };
    }

    case 'UNDO': {
      const latest = state.undoStack[state.undoStack.length - 1];
      if (!latest) {
        return state;
      }
      return {
        board: latest.previousState,
        undoStack: state.undoStack.slice(0, -1),
      };
    }

    case 'DISMISS_UNDO': {
      if (state.undoStack.length === 0) {
        return state;
      }
      return {
        ...state,
        undoStack: state.undoStack.slice(0, -1),
      };
    }
  }
}

export interface UseTaskBoardOptions {
  storage?: StorageLike | null;
  todayDate?: string;
}

export function useTaskBoard(
  filter: TaskFilter = DEFAULT_TASK_FILTER,
  options: UseTaskBoardOptions = {},
) {
  const { storage, todayDate: providedTodayDate } = options;
  const todayDate = providedTodayDate ?? getTodayLocalDate();

  const [state, dispatch] = useReducer(boardReducer, undefined, () => ({
    board: loadBoardState(storage, todayDate),
    undoStack: [],
  }));

  useEffect(() => {
    saveBoardState(state.board, storage);
  }, [state.board, storage]);

  const addTask = useCallback((draft: TaskDraft): Task | null => {
    const title = draft.title.trim();
    if (!title) {
      return null;
    }
    const nowIso = new Date().toISOString();
    const task: Task = {
      id: createId(),
      title,
      notes: (draft.notes ?? '').trim(),
      quadrant: draft.quadrant,
      dueDate: isValidDateString(draft.dueDate) ? draft.dueDate : null,
      tags: normalizeTags(draft.tags ?? []),
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
    };
    dispatch({ type: 'ADD_TASK', payload: { task } });
    return task;
  }, []);

  const updateTask = useCallback((id: string, draft: Partial<TaskDraft>) => {
    dispatch({
      type: 'UPDATE_TASK',
      payload: { id, draft, nowIso: new Date().toISOString() },
    });
  }, []);

  const moveTask = useCallback((id: string, quadrant: QuadrantId) => {
    dispatch({
      type: 'MOVE_TASK',
      payload: { id, quadrant, nowIso: new Date().toISOString() },
    });
  }, []);

  const completeTask = useCallback((id: string) => {
    dispatch({
      type: 'COMPLETE_TASK',
      payload: { id, nowIso: new Date().toISOString(), undoId: createId() },
    });
  }, []);

  const restoreTask = useCallback((id: string) => {
    dispatch({
      type: 'RESTORE_TASK',
      payload: { id, nowIso: new Date().toISOString() },
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({
      type: 'DELETE_TASK',
      payload: { id, undoId: createId() },
    });
  }, []);

  const clearCompleted = useCallback(() => {
    dispatch({
      type: 'CLEAR_COMPLETED',
      payload: { undoId: createId() },
    });
  }, []);

  const clearSampleData = useCallback(() => {
    dispatch({
      type: 'CLEAR_SAMPLE_DATA',
      payload: { undoId: createId() },
    });
  }, []);

  const undoLastAction = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const dismissUndo = useCallback(() => {
    dispatch({ type: 'DISMISS_UNDO' });
  }, []);

  const activeTasksByQuadrant = useMemo(
    () => groupActiveTasksByQuadrant(state.board.tasks, filter, todayDate),
    [state.board.tasks, filter, todayDate],
  );

  const completedTasks = useMemo(
    () => getCompletedTasks(state.board.tasks),
    [state.board.tasks],
  );

  const availableTags = useMemo(
    () => collectAllTags(state.board.tasks),
    [state.board.tasks],
  );

  const stats = useMemo(
    () => computeBoardStats(state.board.tasks, todayDate),
    [state.board.tasks, todayDate],
  );

  const latestUndo =
    state.undoStack[state.undoStack.length - 1] ?? null;

  return {
    tasks: state.board.tasks,
    isSampleData: state.board.isSampleData,
    todayDate,
    activeTasksByQuadrant,
    completedTasks,
    availableTags,
    stats,
    latestUndo,
    addTask,
    updateTask,
    moveTask,
    completeTask,
    restoreTask,
    deleteTask,
    clearCompleted,
    clearSampleData,
    undoLastAction,
    dismissUndo,
  };
}
