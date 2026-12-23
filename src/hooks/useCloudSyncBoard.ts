import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTodayLocalDate, isValidDateString } from '../domain/dueDate';
import { createSampleTasks } from '../domain/seed';
import {
  collectAllTags,
  computeBoardStats,
  DEFAULT_TASK_FILTER,
  getCompletedTasks,
  groupActiveTasksByQuadrant,
  normalizeTags,
} from '../domain/taskOps';
import type {
  QuadrantId,
  Task,
  TaskDraft,
  TaskFilter,
  UndoEntry,
} from '../domain/types';
import {
  firestoreTaskRepository,
  MAX_NOTES_LENGTH,
  MAX_TAG_LENGTH,
  MAX_TAGS_COUNT,
  MAX_TITLE_LENGTH,
  type CloudTaskRepository,
} from '../storage/firestoreTaskRepository';
import type { AuthController, AuthUserSummary } from './useAuth';

interface CloudUndoAction {
  id: string;
  message: string;
  restore: () => Promise<void>;
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface UseCloudSyncBoardOptions {
  repository?: CloudTaskRepository;
  todayDate?: string;
}

export function useCloudSyncBoard(
  auth: AuthController,
  filter: TaskFilter = DEFAULT_TASK_FILTER,
  options: UseCloudSyncBoardOptions = {},
) {
  const repository = options.repository ?? firestoreTaskRepository;
  const todayDate = options.todayDate ?? getTodayLocalDate();

  const [cloudTasks, setCloudTasks] = useState<Task[]>([]);
  const [syncedUid, setSyncedUid] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<CloudUndoAction[]>([]);

  const previewSampleTasks = useMemo(
    () => createSampleTasks(todayDate),
    [todayDate],
  );

  const cloudTasksRef = useRef<Task[]>(cloudTasks);
  useEffect(() => {
    cloudTasksRef.current =
      auth.user && syncedUid === auth.user.uid ? cloudTasks : [];
  }, [auth.user, cloudTasks, syncedUid]);

  useEffect(() => {
    if (!auth.user) {
      return;
    }

    const activeUid = auth.user.uid;
    let cancelled = false;
    const unsubscribe = repository.subscribeTasks(
      activeUid,
      (incoming) => {
        if (cancelled) {
          return;
        }
        setCloudTasks(incoming);
        setSyncedUid(activeUid);
        setSyncError(null);
      },
      () => {
        if (cancelled) {
          return;
        }
        setSyncedUid(activeUid);
        setSyncError('無法同步雲端資料，請確認網路連線或稍後重試。');
      },
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [auth.user, repository]);

  const effectiveTasks = useMemo(
    () =>
      auth.user
        ? syncedUid === auth.user.uid
          ? cloudTasks
          : []
        : previewSampleTasks,
    [auth.user, cloudTasks, previewSampleTasks, syncedUid],
  );
  const isPreviewMode = !auth.user;
  const isCloudSyncing = auth.user !== null && syncedUid !== auth.user.uid;

  const ensureSignedInUser = useCallback(async (): Promise<AuthUserSummary | null> => {
    if (auth.user) {
      return auth.user;
    }
    return auth.signIn();
  }, [auth]);

  const pushUndo = useCallback((action: CloudUndoAction) => {
    setUndoStack((prev) => [...prev.slice(-9), action]);
  }, []);

  const runCloudMutation = useCallback(async (fn: () => Promise<void>) => {
    setSyncError(null);
    try {
      await fn();
    } catch {
      setSyncError('儲存至雲端失敗，請稍後再試。');
    }
  }, []);

  const addTask = useCallback(
    async (draft: TaskDraft): Promise<Task | null> => {
      const title = draft.title.trim().slice(0, MAX_TITLE_LENGTH);
      if (!title) {
        return null;
      }

      const activeUser = await ensureSignedInUser();
      if (!activeUser) {
        return null;
      }

      const nowIso = new Date().toISOString();
      const task: Task = {
        id: createId(),
        title,
        notes: (draft.notes ?? '').trim().slice(0, MAX_NOTES_LENGTH),
        quadrant: draft.quadrant,
        dueDate: isValidDateString(draft.dueDate) ? draft.dueDate : null,
        tags: normalizeTags(draft.tags ?? [])
          .map((tag) => tag.slice(0, MAX_TAG_LENGTH))
          .slice(0, MAX_TAGS_COUNT),
        status: 'active',
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: null,
      };

      await runCloudMutation(() => repository.createTask(activeUser.uid, task));
      return task;
    },
    [ensureSignedInUser, repository, runCloudMutation],
  );

  const updateTask = useCallback(
    async (id: string, draft: Partial<TaskDraft>) => {
      const activeUser = await ensureSignedInUser();
      if (!activeUser) {
        return;
      }

      const existing = cloudTasksRef.current.find((task) => task.id === id);
      if (!existing) {
        return;
      }

      const nextTitle =
        draft.title !== undefined
          ? draft.title.trim().slice(0, MAX_TITLE_LENGTH)
          : existing.title;
      if (!nextTitle) {
        return;
      }

      const updated: Task = {
        ...existing,
        title: nextTitle,
        notes:
          draft.notes !== undefined
            ? draft.notes.trim().slice(0, MAX_NOTES_LENGTH)
            : existing.notes,
        quadrant: draft.quadrant ?? existing.quadrant,
        dueDate:
          draft.dueDate !== undefined
            ? isValidDateString(draft.dueDate)
              ? draft.dueDate
              : null
            : existing.dueDate,
        tags:
          draft.tags !== undefined
            ? normalizeTags(draft.tags)
                .map((tag) => tag.slice(0, MAX_TAG_LENGTH))
                .slice(0, MAX_TAGS_COUNT)
            : existing.tags,
        updatedAt: new Date().toISOString(),
      };

      await runCloudMutation(() =>
        repository.updateTask(activeUser.uid, updated),
      );
    },
    [ensureSignedInUser, repository, runCloudMutation],
  );

  const moveTask = useCallback(
    async (id: string, quadrant: QuadrantId) => {
      const activeUser = await ensureSignedInUser();
      if (!activeUser) {
        return;
      }

      const existing = cloudTasksRef.current.find((task) => task.id === id);
      if (!existing || existing.quadrant === quadrant) {
        return;
      }

      const moved: Task = {
        ...existing,
        quadrant,
        updatedAt: new Date().toISOString(),
      };

      await runCloudMutation(() =>
        repository.updateTask(activeUser.uid, moved),
      );
    },
    [ensureSignedInUser, repository, runCloudMutation],
  );

  const completeTask = useCallback(
    async (id: string) => {
      const activeUser = await ensureSignedInUser();
      if (!activeUser) {
        return;
      }

      const existing = cloudTasksRef.current.find((task) => task.id === id);
      if (!existing || existing.status === 'completed') {
        return;
      }

      const nowIso = new Date().toISOString();
      const completed: Task = {
        ...existing,
        status: 'completed',
        updatedAt: nowIso,
        completedAt: nowIso,
      };

      await runCloudMutation(async () => {
        await repository.updateTask(activeUser.uid, completed);
        pushUndo({
          id: createId(),
          message: `已完成「${existing.title}」`,
          restore: () =>
            repository.updateTask(activeUser.uid, {
              ...existing,
              status: 'active',
              completedAt: null,
              updatedAt: new Date().toISOString(),
            }),
        });
      });
    },
    [ensureSignedInUser, pushUndo, repository, runCloudMutation],
  );

  const restoreTask = useCallback(
    async (id: string) => {
      const activeUser = await ensureSignedInUser();
      if (!activeUser) {
        return;
      }

      const existing = cloudTasksRef.current.find((task) => task.id === id);
      if (!existing || existing.status === 'active') {
        return;
      }

      const restored: Task = {
        ...existing,
        status: 'active',
        updatedAt: new Date().toISOString(),
        completedAt: null,
      };

      await runCloudMutation(() =>
        repository.updateTask(activeUser.uid, restored),
      );
    },
    [ensureSignedInUser, repository, runCloudMutation],
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const activeUser = await ensureSignedInUser();
      if (!activeUser) {
        return;
      }

      const existing = cloudTasksRef.current.find((task) => task.id === id);
      if (!existing) {
        return;
      }

      await runCloudMutation(async () => {
        await repository.deleteTask(id);
        pushUndo({
          id: createId(),
          message: `已刪除「${existing.title}」`,
          restore: () => repository.createTask(activeUser.uid, existing),
        });
      });
    },
    [ensureSignedInUser, pushUndo, repository, runCloudMutation],
  );

  const clearCompleted = useCallback(async () => {
    const activeUser = await ensureSignedInUser();
    if (!activeUser) {
      return;
    }

    const toClear = cloudTasksRef.current.filter(
      (task) => task.status === 'completed',
    );
    if (toClear.length === 0) {
      return;
    }

    await runCloudMutation(async () => {
      await repository.batchDeleteTasks(toClear.map((task) => task.id));
      pushUndo({
        id: createId(),
        message: `已清空 ${toClear.length} 筆已完成任務`,
        restore: () => repository.batchUpsertTasks(activeUser.uid, toClear),
      });
    });
  }, [ensureSignedInUser, pushUndo, repository, runCloudMutation]);

  const seedSampleTasksToCloud = useCallback(async () => {
    const activeUser = await ensureSignedInUser();
    if (!activeUser) {
      return;
    }

    const samples = createSampleTasks(todayDate).map((task) => ({
      ...task,
      id: `${createId()}-${task.quadrant}`,
    }));

    await runCloudMutation(() =>
      repository.batchUpsertTasks(activeUser.uid, samples),
    );
  }, [ensureSignedInUser, repository, runCloudMutation, todayDate]);

  const undoLastAction = useCallback(async () => {
    const latest = undoStack[undoStack.length - 1];
    if (!latest) {
      return;
    }
    setUndoStack((prev) => prev.slice(0, -1));
    await runCloudMutation(() => latest.restore());
  }, [runCloudMutation, undoStack]);

  const dismissUndo = useCallback(() => {
    setUndoStack((prev) => prev.slice(0, -1));
  }, []);

  const activeTasksByQuadrant = useMemo(
    () => groupActiveTasksByQuadrant(effectiveTasks, filter, todayDate),
    [effectiveTasks, filter, todayDate],
  );

  const completedTasks = useMemo(
    () => getCompletedTasks(effectiveTasks),
    [effectiveTasks],
  );

  const availableTags = useMemo(
    () => collectAllTags(effectiveTasks),
    [effectiveTasks],
  );

  const stats = useMemo(
    () => computeBoardStats(effectiveTasks, todayDate),
    [effectiveTasks, todayDate],
  );

  const latestUndoEntry: UndoEntry | null = useMemo(() => {
    const latest = undoStack[undoStack.length - 1];
    if (!latest) {
      return null;
    }
    return {
      id: latest.id,
      message: latest.message,
      previousState: {
        version: 1,
        initialized: true,
        isSampleData: false,
        tasks: [],
      },
    };
  }, [undoStack]);

  return {
    tasks: effectiveTasks,
    isPreviewMode,
    isCloudSyncing,
    syncError,
    todayDate,
    activeTasksByQuadrant,
    completedTasks,
    availableTags,
    stats,
    latestUndo: latestUndoEntry,
    addTask,
    updateTask,
    moveTask,
    completeTask,
    restoreTask,
    deleteTask,
    clearCompleted,
    seedSampleTasksToCloud,
    undoLastAction,
    dismissUndo,
    clearSyncError: () => setSyncError(null),
  };
}
