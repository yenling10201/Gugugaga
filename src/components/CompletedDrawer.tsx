import { useEffect, useId, useRef } from 'react';
import { CheckCircle2, RotateCcw, Trash2, X } from 'lucide-react';
import { QUADRANT_MAP } from '../domain/quadrants';
import type { Task } from '../domain/types';
import { QUADRANT_STYLES } from './quadrantStyles';

export interface CompletedDrawerProps {
  isOpen: boolean;
  tasks: readonly Task[];
  onClose: () => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const completedDateFormatter = new Intl.DateTimeFormat('zh-TW', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function formatCompletedTime(iso: string | null): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return completedDateFormatter.format(date);
}

export function CompletedDrawer({
  isOpen,
  tasks,
  onClose,
  onRestore,
  onDelete,
  onClearAll,
}: CompletedDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const headingId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!isOpen && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [isOpen]);

  const isPointerOutside = (
    event: React.PointerEvent<HTMLDialogElement>,
    dialog: HTMLDialogElement,
  ) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
      onPointerDown={(event) => {
        if (
          dialogRef.current &&
          !('closedBy' in HTMLDialogElement.prototype)
        ) {
          pressedOutsideRef.current = isPointerOutside(
            event,
            dialogRef.current,
          );
        }
      }}
      onPointerUp={(event) => {
        if (
          dialogRef.current &&
          !('closedBy' in HTMLDialogElement.prototype) &&
          pressedOutsideRef.current &&
          isPointerOutside(event, dialogRef.current)
        ) {
          dialogRef.current.close();
        }
        pressedOutsideRef.current = false;
      }}
      className="m-0 ml-auto h-dvh max-h-dvh w-[min(92vw,27rem)] border-l border-[#DBD0BE] bg-[#FAF6EE] p-0 text-[#3A2E27] shadow-2xl dark:border-stone-800 dark:bg-[#191b1f] dark:text-stone-100"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#E5DBCA] px-5 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-4.5 w-4.5 text-[#5A7E60] dark:text-[#8CB393]"
              aria-hidden="true"
            />
            <h2
              id={headingId}
              className="text-base font-semibold tracking-tight text-[#3A2E27] dark:text-stone-100"
            >
              已完成歷史
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[#ECE3D4] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#4E3F35] dark:bg-stone-800 dark:text-stone-200">
              {tasks.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉已完成歷史"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6E5D50] transition-colors hover:bg-[#EFE7D9] hover:text-[#3A2E27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tasks.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5C8B5] px-6 py-12 text-center dark:border-stone-800">
              <CheckCircle2
                className="mb-2.5 h-8 w-8 text-[#C5B6A0] dark:text-stone-600"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#4E3F35] dark:text-stone-300">
                還沒有已完成的任務
              </p>
              <p className="mt-1 text-xs text-[#6E5D50] dark:text-stone-400">
                在四象限中勾選完成任務後，就會自動收納到這裡，隨時可以還原或檢視回顧。
              </p>
            </div>
          ) : (
            <ul className="space-y-3" aria-label="已完成任務清單">
              {tasks.map((task) => {
                const quadrant = QUADRANT_MAP[task.quadrant];
                const styles = QUADRANT_STYLES[task.quadrant];
                const completedLabel = formatCompletedTime(task.completedAt);

                return (
                  <li
                    key={task.id}
                    className="rounded-xl border border-[#E2D8C8] bg-[#F3ECE1]/80 p-3.5 dark:border-stone-800 dark:bg-stone-900/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${styles.badgeClass}`}
                      >
                        {quadrant.code}・{quadrant.title}
                      </span>
                      {completedLabel && (
                        <span className="text-[11px] tabular-nums text-[#7D6C5E] dark:text-stone-500">
                          完成於 {completedLabel}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm font-medium text-[#5F4F43] line-through decoration-[#A69685] break-words dark:text-stone-300 dark:decoration-stone-500">
                      {task.title}
                    </p>

                    {task.notes && (
                      <p className="mt-1 line-clamp-2 text-xs text-[#6E5D50] break-words dark:text-stone-400">
                        {task.notes}
                      </p>
                    )}

                    {task.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {task.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex rounded-md bg-[#E7DEC9]/80 px-1.5 py-0.5 text-[11px] font-medium text-[#5A4B40] dark:bg-stone-800 dark:text-stone-300"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-[#E2D8C8] pt-2.5 dark:border-stone-800">
                      <button
                        type="button"
                        onClick={() => onRestore(task.id)}
                        aria-label={`還原「${task.title}」回${quadrant.code}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D5C8B5] bg-[#FAF6EE] px-2.5 py-1 text-xs font-medium text-[#4E3F35] transition-colors hover:bg-[#EAE0D0] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>還原</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task.id)}
                        aria-label={`永久刪除「${task.title}」`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#6E5D50] transition-colors hover:bg-[#F5E0E2] hover:text-[#8B323D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8B323D] dark:text-stone-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>刪除</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {tasks.length > 0 && (
          <div className="flex items-center justify-between border-t border-[#E5DBCA] px-5 py-3.5 dark:border-stone-800">
            <span className="text-xs text-[#6E5D50] dark:text-stone-400">
              清空後可透過復原按鈕還原
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFB5BA] bg-[#F5E0E2] px-3 py-1.5 text-xs font-semibold text-[#8B323D] transition-colors hover:bg-[#EED0D4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B323D] dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>清空已完成</span>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
