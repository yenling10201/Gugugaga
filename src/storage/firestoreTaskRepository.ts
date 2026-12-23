import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { isValidDateString } from '../domain/dueDate';
import { normalizeTags } from '../domain/taskOps';
import type { Task } from '../domain/types';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase/client';
import { sanitizeTask } from './taskStorage';

export const TASKS_COLLECTION = 'tasks';
export const MAX_TITLE_LENGTH = 200;
export const MAX_NOTES_LENGTH = 2000;
export const MAX_TAGS_COUNT = 20;
export const MAX_TAG_LENGTH = 40;

export interface FirestoreTaskDocument {
  ownerId: string;
  title: string;
  notes: string;
  quadrant: Task['quadrant'];
  dueDate: string | null;
  tags: string[];
  status: Task['status'];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface CloudTaskRepository {
  subscribeTasks(
    uid: string,
    onTasks: (tasks: Task[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe;
  createTask(uid: string, task: Task): Promise<void>;
  updateTask(uid: string, task: Task): Promise<void>;
  deleteTask(taskId: string): Promise<void>;
  batchUpsertTasks(uid: string, tasks: readonly Task[]): Promise<void>;
  batchDeleteTasks(taskIds: readonly string[]): Promise<void>;
}

export function toFirestoreTaskDocument(
  uid: string,
  task: Task,
): FirestoreTaskDocument {
  const title = task.title.trim().slice(0, MAX_TITLE_LENGTH);
  const notes = task.notes.trim().slice(0, MAX_NOTES_LENGTH);
  const tags = normalizeTags(task.tags)
    .map((tag) => tag.slice(0, MAX_TAG_LENGTH))
    .slice(0, MAX_TAGS_COUNT);
  const dueDate = isValidDateString(task.dueDate) ? task.dueDate : null;

  return {
    ownerId: uid,
    title,
    notes,
    quadrant: task.quadrant,
    dueDate,
    tags,
    status: task.status,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    completedAt: task.status === 'completed' ? task.completedAt : null,
  };
}

export const firestoreTaskRepository: CloudTaskRepository = {
  subscribeTasks(uid, onTasks, onError) {
    const tasksQuery = query(
      collection(db, TASKS_COLLECTION),
      where('ownerId', '==', uid),
    );

    return onSnapshot(
      tasksQuery,
      (snapshot) => {
        const loaded: Task[] = [];
        snapshot.forEach((docSnap) => {
          const sanitized = sanitizeTask({
            id: docSnap.id,
            ...docSnap.data(),
          });
          if (sanitized) {
            loaded.push(sanitized);
          }
        });
        onTasks(loaded);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, TASKS_COLLECTION);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );
  },

  async createTask(uid, task) {
    const path = `${TASKS_COLLECTION}/${task.id}`;
    try {
      await setDoc(
        doc(db, TASKS_COLLECTION, task.id),
        toFirestoreTaskDocument(uid, task),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  },

  async updateTask(uid, task) {
    const path = `${TASKS_COLLECTION}/${task.id}`;
    const payload = toFirestoreTaskDocument(uid, task);
    try {
      await updateDoc(doc(db, TASKS_COLLECTION, task.id), {
        title: payload.title,
        notes: payload.notes,
        quadrant: payload.quadrant,
        dueDate: payload.dueDate,
        tags: payload.tags,
        status: payload.status,
        updatedAt: payload.updatedAt,
        completedAt: payload.completedAt,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  },

  async deleteTask(taskId) {
    const path = `${TASKS_COLLECTION}/${taskId}`;
    try {
      await deleteDoc(doc(db, TASKS_COLLECTION, taskId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  },

  async batchUpsertTasks(uid, tasks) {
    if (tasks.length === 0) {
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const task of tasks) {
        batch.set(
          doc(db, TASKS_COLLECTION, task.id),
          toFirestoreTaskDocument(uid, task),
        );
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, TASKS_COLLECTION);
    }
  },

  async batchDeleteTasks(taskIds) {
    if (taskIds.length === 0) {
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const id of taskIds) {
        batch.delete(doc(db, TASKS_COLLECTION, id));
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, TASKS_COLLECTION);
    }
  },
};
