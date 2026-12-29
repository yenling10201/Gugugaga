import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import { formatRelativeDueLabel, getDueStatus } from '../domain/dueDate';
import { QUADRANTS } from '../domain/quadrants';
import type { QuadrantId, Task } from '../domain/types';
import { DUE_STATUS_STYLES } from './quadrantStyles';

export interface TaskCardProps {
  task: Task;
  todayDate: string;
  isDragging: boolean;
  onComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, quadrant: QuadrantId) => void;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
  onTagClick?: (tag: string) => void;
}

export function TaskCard({
  task,
  todayDate,
  isDragging,
  onComplete,
  onEdit,
  onDelete,
  onMove,
  onDragStart,
  onDragEnd,
  onTagClick,
}: TaskCardProps) {
  const dueStatus = getDueStatus(task.dueDate, todayDate);
  const dueLabel = formatRelativeDueLabel(task.dueDate, todayDate);

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', task.id);
        event.dataTransfer.effectAllowed = 'move';
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      aria-label={`任務：${task.title}`}
      className={[
        'group rounded-xl border bg-[#FAF6EE] p-3.5 shadow-[0_1px_2px_rgba(74,54,42,0.06)] transition-all duration-150',
        'border-[#E1D7C7] hover:border-[#CEC0AB] hover:shadow-[0_3px_10px_rgba(74,54,42,0.09)]',
        'dark:border-stone-800 dark:bg-[#191b1f] dark:hover:border-stone-700',
        isDragging ? 'opacity-45 scale-[0.98] ring-2 ring-[#A99681]/55' : '',
      ].join(' ')}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={() => onComplete(task.id)}
          aria-label={`標記「${task.title}」為已完成`}
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#C9BAA5] bg-[#F5EFE4] text-transparent transition-colors hover:border-[#5D8263] hover:bg-[#E5EFE6] hover:text-[#3C6143] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-600 dark:bg-stone-900 dark:hover:border-emerald-400 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-400 dark:focus-visible:outline-stone-100"
        >
          <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-medium leading-snug text-[#3A2E27] break-words dark:text-stone-100">
              {task.title}
            </h3>
            <span
              className="mt-0.5 hidden shrink-0 cursor-grab text-[#C8B9A6] transition-colors group-hover:text-[#7D6B5D] active:cursor-grabbing sm:inline-flex dark:text-stone-600 dark:group-hover:text-stone-400"
              title="拖拉移動至其他象限"
              aria-hidden="true"
            >
              <GripVertical className="h-4 w-4" />
            </span>
          </div>

          {task.notes && (
            <p className="line-clamp-2 text-xs leading-relaxed text-[#6E5D50] break-words dark:text-stone-400">
              {task.notes}
            </p>
          )}

          {(dueLabel || task.tags.length > 0) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {dueLabel && dueStatus !== 'none' && (
                <span
                  className={[
                    'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium tabular-nums',
                    DUE_STATUS_STYLES[dueStatus],
                  ].join(' ')}
                >
                  {dueStatus === 'overdue' ? (
                    <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : dueStatus === 'due-soon' ? (
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{dueLabel}</span>
                </span>
              )}

              {task.tags.map((tag) =>
                onTagClick ? (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagClick(tag)}
                    className="inline-flex items-center rounded-md bg-[#EFE7D9] px-1.5 py-0.5 text-[11px] font-medium text-[#5A4B40] transition-colors hover:bg-[#E5DAC8] hover:text-[#3A2E27] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 dark:hover:text-stone-100"
                  >
                    #{tag}
                  </button>
                ) : (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-md bg-[#EFE7D9] px-1.5 py-0.5 text-[11px] font-medium text-[#5A4B40] dark:bg-stone-800 dark:text-stone-300"
                  >
                    #{tag}
                  </span>
                ),
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE3D5] pt-2.5 dark:border-stone-800/80">
        <label className="flex items-center gap-1.5 text-[11px] text-[#6E5D50] dark:text-stone-400">
          <span className="sr-only">移動「{task.title}」至其他象限</span>
          <select
            aria-label={`移動「${task.title}」至其他象限`}
            value={task.quadrant}
            onChange={(event) =>
              onMove(task.id, event.target.value as QuadrantId)
            }
            className="rounded-md border border-[#DDD2C0] bg-[#F3ECE1] px-2 py-1 text-[11px] font-medium text-[#4E3F35] transition-colors hover:border-[#C5B6A0] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:border-stone-600 dark:focus-visible:outline-stone-100"
          >
            {QUADRANTS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.code}・{q.actionLabel}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`編輯「${task.title}」`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#6E5D50] transition-colors hover:bg-[#EFE7D9] hover:text-[#3A2E27] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 dark:focus-visible:outline-stone-100"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>編輯</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`刪除「${task.title}」`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#6E5D50] transition-colors hover:bg-[#F5E0E2] hover:text-[#8B323D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8B323D] dark:text-stone-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>刪除</span>
          </button>
        </div>
      </div>
    </article>
  );
}
