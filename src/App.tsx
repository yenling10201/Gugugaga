import { useState } from 'react';
import { AlertCircle, CheckCircle2, LayoutGrid, Plus, Sparkles } from 'lucide-react';
import { QuadrantBoard } from './components/QuadrantBoard';
import { TaskFormModal } from './components/TaskFormModal';
import { UndoToast } from './components/UndoToast';
import type { QuadrantId, Task, TaskDraft } from './domain/types';
import { useTaskBoard } from './hooks/useTaskBoard';

export function App() {
  const {
    isSampleData,
    todayDate,
    activeTasksByQuadrant,
    stats,
    latestUndo,
    addTask,
    updateTask,
    moveTask,
    completeTask,
    deleteTask,
    clearSampleData,
    undoLastAction,
    dismissUndo,
  } = useTaskBoard();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuadrant, setModalQuadrant] = useState<QuadrantId>('q1');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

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

  return (
    <div className="min-h-dvh bg-[#f6f6f3] text-stone-900 dark:bg-[#111214] dark:text-stone-100">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#f6f6f3]/90 backdrop-blur-md dark:border-stone-800/80 dark:bg-[#111214]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-xs dark:bg-stone-100 dark:text-stone-900">
              <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100">
                Gugugaga 四象限任務管理
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                依緊急與重要程度聚焦待辦，拖拉即可重新歸類
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-2 text-xs font-medium text-stone-600 sm:flex dark:text-stone-300">
              <span className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 tabular-nums dark:border-stone-800 dark:bg-stone-900">
                待辦 <strong>{stats.totalActive}</strong>
              </span>
              {stats.overdueCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 tabular-nums text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  已逾期 <strong>{stats.overdueCount}</strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 tabular-nums dark:border-stone-800 dark:bg-stone-900">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                已完成 <strong>{stats.totalCompleted}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => openCreateModal('q1')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white dark:focus-visible:outline-stone-100"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>新增任務</span>
            </button>
          </div>
        </div>
      </header>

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

        <QuadrantBoard
          activeTasksByQuadrant={activeTasksByQuadrant}
          todayDate={todayDate}
          onAddClick={openCreateModal}
          onComplete={completeTask}
          onEdit={openEditModal}
          onDelete={deleteTask}
          onMove={moveTask}
        />
      </main>

      <TaskFormModal
        isOpen={modalOpen}
        initialQuadrant={modalQuadrant}
        editingTask={editingTask}
        onClose={closeModal}
        onSubmit={handleSubmitTask}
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
