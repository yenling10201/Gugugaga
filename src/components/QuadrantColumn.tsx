import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import type { QuadrantId, QuadrantMeta, Task } from '../domain/types';
import { QUADRANT_STYLES } from './quadrantStyles';
import { TaskCard } from './TaskCard';

export interface QuadrantColumnProps {
  quadrant: QuadrantMeta;
  tasks: readonly Task[];
  todayDate: string;
  draggingTaskId: string | null;
  onAddClick: (quadrant: QuadrantId) => void;
  onComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, targetQuadrant: QuadrantId) => void;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
  isFiltering?: boolean;
  onTagClick?: (tag: string) => void;
}

export function QuadrantColumn({
  quadrant,
  tasks,
  todayDate,
  draggingTaskId,
  onAddClick,
  onComplete,
  onEdit,
  onDelete,
  onMove,
  onDragStart,
  onDragEnd,
  isFiltering = false,
  onTagClick,
}: QuadrantColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const dragDepthRef = useRef(0);
  const styles = QUADRANT_STYLES[quadrant.id];

  const handleDragEnter = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = () => {
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragOver(false);
    const taskId = event.dataTransfer.getData('text/plain') || draggingTaskId;
    if (taskId) {
      onMove(taskId, quadrant.id);
    }
    onDragEnd();
  };

  return (
    <section
      aria-labelledby={`quadrant-heading-${quadrant.id}`}
      data-quadrant={quadrant.id}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={[
        'flex min-h-[300px] flex-col rounded-2xl border bg-[#EBE2D3] p-4 transition-all duration-150',
        'border-[#DBD0BE] dark:border-stone-800/90 dark:bg-[#15171a]',
        isDragOver ? styles.dropRingClass : '',
      ].join(' ')}
    >
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${styles.dotClass}`}
              aria-hidden="true"
            />
            <span
              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles.badgeClass}`}
            >
              {quadrant.code}
            </span>
            <h2
              id={`quadrant-heading-${quadrant.id}`}
              className="text-base font-semibold tracking-tight text-[#3A2E27] dark:text-stone-100"
            >
              {quadrant.title}
            </h2>
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${styles.actionPillClass}`}
            >
              {quadrant.actionLabel}
            </span>
          </div>
          <p className="text-xs text-[#6E5D50] dark:text-stone-400">
            {quadrant.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            aria-label={`${quadrant.title}共 ${tasks.length} 筆待辦`}
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#DFD5C5] px-2 text-xs font-semibold tabular-nums text-[#4E3F35] dark:bg-stone-800 dark:text-stone-200"
          >
            {tasks.length}
          </span>
          <button
            type="button"
            onClick={() => onAddClick(quadrant.id)}
            aria-label={`在${quadrant.code} ${quadrant.title}新增任務`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D5C9B6] bg-[#FAF6EE] text-[#5F4F43] transition-colors hover:border-[#C2B39D] hover:bg-[#F3ECE1] hover:text-[#3A2E27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-100 dark:focus-visible:outline-stone-100"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-2.5">
        {tasks.length === 0 ? (
          <div
            className={[
              'flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition-colors',
              isDragOver
                ? 'border-[#A99681] bg-[#FAF6EE]/85 dark:border-stone-500 dark:bg-stone-900/60'
                : 'border-[#D4C7B4] bg-[#F5EFE4]/55 dark:border-stone-800 dark:bg-stone-900/20',
            ].join(' ')}
          >
            <p className="text-xs font-medium text-[#6E5D50] dark:text-stone-400">
              {isDragOver
                ? `放開以移至 ${quadrant.code}（${quadrant.actionLabel}）`
                : isFiltering
                  ? '沒有符合目前篩選條件的任務'
                  : '目前沒有待辦事項'}
            </p>
            {!isDragOver && !isFiltering && (
              <button
                type="button"
                onClick={() => onAddClick(quadrant.id)}
                className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-[#D5C9B6] bg-[#FAF6EE] px-2.5 py-1.5 text-xs font-medium text-[#4E3F35] transition-colors hover:bg-[#F3ECE1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>新增至此象限</span>
              </button>
            )}
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              todayDate={todayDate}
              isDragging={draggingTaskId === task.id}
              onComplete={onComplete}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onTagClick={onTagClick}
            />
          ))
        )}
      </div>
    </section>
  );
}
