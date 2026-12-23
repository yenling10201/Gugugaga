import { useMemo, useState } from 'react';
import { AuthSyncBanner } from './components/AuthSyncBanner';
import { CompletedDrawer } from './components/CompletedDrawer';
import { FilterBar } from './components/FilterBar';
import { HeaderBar } from './components/HeaderBar';
import { QuadrantBoard } from './components/QuadrantBoard';
import { StatsPanel } from './components/StatsPanel';
import { TaskFormModal } from './components/TaskFormModal';
import { UndoToast } from './components/UndoToast';
import { DEFAULT_TASK_FILTER } from './domain/taskOps';
import type { QuadrantId, Task, TaskDraft, TaskFilter } from './domain/types';
import { useAuth, type AuthController } from './hooks/useAuth';
import { useCloudSyncBoard } from './hooks/useCloudSyncBoard';
import { useTheme } from './hooks/useTheme';
import type { CloudTaskRepository } from './storage/firestoreTaskRepository';

export interface AppProps {
  authController?: AuthController;
  repository?: CloudTaskRepository;
}

function AppShell({
  auth,
  repository,
}: {
  auth: AuthController;
  repository?: CloudTaskRepository;
}) {
  const [filter, setFilter] = useState<TaskFilter>(DEFAULT_TASK_FILTER);
  const [showStats, setShowStats] = useState(false);
  const [completedOpen, setCompletedOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuadrant, setModalQuadrant] = useState<QuadrantId>('q1');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { theme, toggleTheme } = useTheme();
  const {
    tasks,
    isPreviewMode,
    isCloudSyncing,
    syncError,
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
    seedSampleTasksToCloud,
    undoLastAction,
    dismissUndo,
    clearSyncError,
  } = useCloudSyncBoard(auth, filter, { repository });

  const isFiltering =
    filter.query.trim().length > 0 ||
    filter.tag !== null ||
    filter.due !== 'all';

  const visibleActiveCount = useMemo(
    () =>
      activeTasksByQuadrant.q1.length +
      activeTasksByQuadrant.q2.length +
      activeTasksByQuadrant.q3.length +
      activeTasksByQuadrant.q4.length,
    [activeTasksByQuadrant],
  );

  const openCreateModal = (quadrant: QuadrantId = 'q1') => {
    setEditingTask(null);
    setModalQuadrant(quadrant);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setModalQuadrant(task.quadrant);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmitTask = (draft: TaskDraft, editingId?: string) => {
    if (editingId) {
      void updateTask(editingId, draft);
    } else {
      void addTask(draft);
    }
  };

  const handleTagClick = (tag: string) => {
    setFilter((prev) => ({
      ...prev,
      tag: prev.tag === tag ? null : tag,
    }));
  };

  return (
    <div className="min-h-dvh bg-[#f6f6f3] text-stone-900 transition-colors dark:bg-[#111214] dark:text-stone-100">
      <HeaderBar
        stats={stats}
        theme={theme}
        showStats={showStats}
        auth={auth}
        isCloudSyncing={isCloudSyncing}
        onToggleStats={() => setShowStats((prev) => !prev)}
        onOpenCompleted={() => setCompletedOpen(true)}
        onToggleTheme={toggleTheme}
        onAddClick={() => openCreateModal('q1')}
      />

      <main className="mx-auto max-w-7xl space-y-4 px-4 pt-5 pb-20 sm:px-6">
        <AuthSyncBanner
          auth={auth}
          isPreviewMode={isPreviewMode}
          isCloudSyncing={isCloudSyncing}
          totalTasks={tasks.length}
          syncError={syncError}
          onSeedSamples={() => {
            void seedSampleTasksToCloud();
          }}
          onClearSyncError={clearSyncError}
        />

        {showStats && <StatsPanel stats={stats} />}

        <FilterBar
          filter={filter}
          availableTags={availableTags}
          stats={stats}
          visibleActiveCount={visibleActiveCount}
          onChange={setFilter}
          onReset={() => setFilter(DEFAULT_TASK_FILTER)}
        />

        <QuadrantBoard
          activeTasksByQuadrant={activeTasksByQuadrant}
          todayDate={todayDate}
          isFiltering={isFiltering}
          onAddClick={openCreateModal}
          onComplete={(id) => {
            void completeTask(id);
          }}
          onEdit={openEditModal}
          onDelete={(id) => {
            void deleteTask(id);
          }}
          onMove={(id, target) => {
            void moveTask(id, target);
          }}
          onTagClick={handleTagClick}
        />
      </main>

      <TaskFormModal
        isOpen={modalOpen}
        initialQuadrant={modalQuadrant}
        editingTask={editingTask}
        onClose={closeModal}
        onSubmit={handleSubmitTask}
      />

      <CompletedDrawer
        isOpen={completedOpen}
        tasks={completedTasks}
        onClose={() => setCompletedOpen(false)}
        onRestore={(id) => {
          void restoreTask(id);
        }}
        onDelete={(id) => {
          void deleteTask(id);
        }}
        onClearAll={() => {
          void clearCompleted();
        }}
      />

      <UndoToast
        entry={latestUndo}
        onUndo={() => {
          void undoLastAction();
        }}
        onDismiss={dismissUndo}
      />
    </div>
  );
}

function DefaultAuthApp({ repository }: { repository?: CloudTaskRepository }) {
  const auth = useAuth();
  return <AppShell auth={auth} repository={repository} />;
}

export function App({ authController, repository }: AppProps = {}) {
  if (authController) {
    return <AppShell auth={authController} repository={repository} />;
  }
  return <DefaultAuthApp repository={repository} />;
}

export default App;
