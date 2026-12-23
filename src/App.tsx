import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CompletedDrawer } from './components/CompletedDrawer';
import { FilterBar } from './components/FilterBar';
import { HeaderBar } from './components/HeaderBar';
import { QuadrantBoard } from './components/QuadrantBoard';
import { StatsPanel } from './components/StatsPanel';
import { TaskFormModal } from './components/TaskFormModal';
import { UndoToast } from './components/UndoToast';
import { DEFAULT_TASK_FILTER } from './domain/taskOps';
import type { QuadrantId, Task, TaskDraft, TaskFilter } from './domain/types';
import { useTaskBoard } from './hooks/useTaskBoard';
import { useTheme } from './hooks/useTheme';

export function App() {
  const [filter, setFilter] = useState<TaskFilter>(DEFAULT_TASK_FILTER);
  const [showStats, setShowStats] = useState(false);
  const [completedOpen, setCompletedOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuadrant, setModalQuadrant] = useState<QuadrantId>('q1');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { theme, toggleTheme } = useTheme();
  const {
    isSampleData,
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
  } = useTaskBoard(filter);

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
      updateTask(editingId, draft);
    } else {
      addTask(draft);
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
        onToggleStats={() => setShowStats((prev) => !prev)}
        onOpenCompleted={() => setCompletedOpen(true)}
        onToggleTheme={toggleTheme}
        onAddClick={() => openCreateModal('q1')}
      />

      <main className="mx-auto max-w-7xl space-y-4 px-4 pt-5 pb-20 sm:px-6">
        {isSampleData && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-stone-800 dark:bg-[#191b1f]"
          >
            <div className="flex items-center gap-2 text-stone-700 dark:text-stone-200">
              <Sparkles
                className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <span>
                已為你載入 4 筆示範任務（每象限 1 筆），可以直接拖拉分類、勾選完成或一鍵清空開始使用。
              </span>
            </div>
            <button
              type="button"
              onClick={clearSampleData}
              className="shrink-0 rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              一鍵清空範例
            </button>
          </div>
        )}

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
          onComplete={completeTask}
          onEdit={openEditModal}
          onDelete={deleteTask}
          onMove={moveTask}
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
        onRestore={restoreTask}
        onDelete={deleteTask}
        onClearAll={clearCompleted}
      />

      <UndoToast
        entry={latestUndo}
        onUndo={undoLastAction}
        onDismiss={dismissUndo}
      />
    </div>
  );
}

export default App;
