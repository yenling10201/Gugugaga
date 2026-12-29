import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { QUADRANTS } from '../domain/quadrants';
import { parseTagsInput } from '../domain/taskOps';
import type { QuadrantId, Task, TaskDraft } from '../domain/types';
import { QUADRANT_STYLES } from './quadrantStyles';

export interface TaskFormModalProps {
  isOpen: boolean;
  initialQuadrant: QuadrantId;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (draft: TaskDraft, editingId?: string) => void;
}

interface TaskFormBodyProps {
  headingId: string;
  initialQuadrant: QuadrantId;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (draft: TaskDraft, editingId?: string) => void;
}

function TaskFormBody({
  headingId,
  initialQuadrant,
  editingTask,
  onClose,
  onSubmit,
}: TaskFormBodyProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);

  const titleFieldId = useId();
  const dueFieldId = useId();
  const tagsFieldId = useId();
  const notesFieldId = useId();
  const titleErrorId = useId();

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [quadrant, setQuadrant] = useState<QuadrantId>(
    editingTask?.quadrant ?? initialQuadrant,
  );
  const [dueDate, setDueDate] = useState(editingTask?.dueDate ?? '');
  const [tagsInput, setTagsInput] = useState(
    editingTask ? editingTask.tags.join(', ') : '',
  );
  const [notes, setNotes] = useState(editingTask?.notes ?? '');
  const [titleError, setTitleError] = useState(false);

  const previewTags = useMemo(() => parseTagsInput(tagsInput), [tagsInput]);

  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError(true);
      titleInputRef.current?.focus();
      return;
    }

    onSubmit(
      {
        title: trimmedTitle,
        quadrant,
        dueDate: dueDate || null,
        tags: previewTags,
        notes: notes.trim(),
      },
      editingTask?.id,
    );
    onClose();
  };

  const isEditMode = editingTask !== null;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col">
      <div className="flex items-center justify-between border-b border-[#E5DBCA] px-5 py-4 dark:border-stone-800">
        <h2
          id={headingId}
          className="text-base font-semibold tracking-tight text-[#3A2E27] dark:text-stone-100"
        >
          {isEditMode ? '編輯任務' : '新增任務'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉視窗"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6E5D50] transition-colors hover:bg-[#EFE7D9] hover:text-[#3A2E27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 px-5 py-4">
        <div className="space-y-1.5">
          <label
            htmlFor={titleFieldId}
            className="block text-xs font-semibold text-[#4E3F35] dark:text-stone-300"
          >
            任務標題 <span className="text-[#9B3945] dark:text-rose-400">*</span>
          </label>
          <input
            ref={titleInputRef}
            id={titleFieldId}
            type="text"
            maxLength={200}
            autoFocus
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (titleError && event.target.value.trim()) {
                setTitleError(false);
              }
            }}
            placeholder="例如：準備明天的產品評審簡報"
            aria-invalid={titleError}
            aria-describedby={titleError ? titleErrorId : undefined}
            className={[
              'w-full rounded-xl border bg-[#F5EFE4] px-3.5 py-2.5 text-sm text-[#3A2E27] placeholder:text-[#8A796B] focus:bg-[#FAF6EE] focus:outline-none focus:ring-2 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:bg-stone-950',
              titleError
                ? 'border-[#C66D76] focus:ring-[#C66D76]/30'
                : 'border-[#D5C8B5] focus:border-[#6D4D39] focus:ring-[#6D4D39]/20 dark:border-stone-700 dark:focus:border-stone-300 dark:focus:ring-stone-300/15',
            ].join(' ')}
          />
          {titleError && (
            <p
              id={titleErrorId}
              className="text-xs font-medium text-[#9B3945] dark:text-rose-400"
            >
              請輸入任務標題再儲存。
            </p>
          )}
        </div>

        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold text-[#4E3F35] dark:text-stone-300">
            所屬象限
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {QUADRANTS.map((item) => {
              const isSelected = quadrant === item.id;
              const styles = QUADRANT_STYLES[item.id];
              return (
                <label
                  key={item.id}
                  className={[
                    'flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition-colors',
                    isSelected
                      ? styles.selectedCardClass
                      : 'border-[#E1D7C7] bg-[#F5EFE4]/75 hover:border-[#C9BAA5] dark:border-stone-800 dark:bg-stone-900/60 dark:hover:border-stone-700',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name="task-quadrant"
                    value={item.id}
                    checked={isSelected}
                    onChange={() => setQuadrant(item.id)}
                    className="mt-1 accent-[#5A3F2E] dark:accent-stone-100"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#3A2E27] dark:text-stone-100">
                      <span
                        className={`h-2 w-2 rounded-full ${styles.dotClass}`}
                        aria-hidden="true"
                      />
                      {item.code}・{item.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#6E5D50] dark:text-stone-400">
                      {item.actionLabel}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor={dueFieldId}
              className="block text-xs font-semibold text-[#4E3F35] dark:text-stone-300"
            >
              到期日（選填）
            </label>
            <input
              id={dueFieldId}
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="w-full rounded-xl border border-[#D5C8B5] bg-[#F5EFE4] px-3 py-2 text-sm tabular-nums text-[#3A2E27] focus:border-[#6D4D39] focus:bg-[#FAF6EE] focus:outline-none focus:ring-2 focus:ring-[#6D4D39]/20 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:focus:border-stone-300 dark:focus:bg-stone-950"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={tagsFieldId}
              className="block text-xs font-semibold text-[#4E3F35] dark:text-stone-300"
            >
              標籤（以逗號或空白分隔）
            </label>
            <input
              id={tagsFieldId}
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="例如：工作, 高優先"
              className="w-full rounded-xl border border-[#D5C8B5] bg-[#F5EFE4] px-3 py-2 text-sm text-[#3A2E27] placeholder:text-[#8A796B] focus:border-[#6D4D39] focus:bg-[#FAF6EE] focus:outline-none focus:ring-2 focus:ring-[#6D4D39]/20 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-300 dark:focus:bg-stone-950"
            />
          </div>
        </div>

        {previewTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label="標籤預覽">
            {previewTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-md bg-[#EFE7D9] px-2 py-0.5 text-xs font-medium text-[#524339] dark:bg-stone-800 dark:text-stone-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor={notesFieldId}
            className="block text-xs font-semibold text-[#4E3F35] dark:text-stone-300"
          >
            備註（選填）
          </label>
          <textarea
            id={notesFieldId}
            rows={3}
            maxLength={2000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="補充具體下一步、參考資訊或委派對象…"
            className="w-full resize-y rounded-xl border border-[#D5C8B5] bg-[#F5EFE4] px-3.5 py-2.5 text-sm text-[#3A2E27] placeholder:text-[#8A796B] focus:border-[#6D4D39] focus:bg-[#FAF6EE] focus:outline-none focus:ring-2 focus:ring-[#6D4D39]/20 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-300 dark:focus:bg-stone-950"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[#E5DBCA] px-5 py-3.5 dark:border-stone-800">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-[#D5C8B5] bg-[#F3ECE1] px-4 py-2 text-sm font-medium text-[#4E3F35] transition-colors hover:bg-[#EAE0D0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
        >
          取消
        </button>
        <button
          type="submit"
          className="rounded-xl bg-[#5A3F2E] px-4 py-2 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#493224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white dark:focus-visible:outline-stone-100"
        >
          {isEditMode ? '儲存變更' : '新增任務'}
        </button>
      </div>
    </form>
  );
}

export function TaskFormModal({
  isOpen,
  initialQuadrant,
  editingTask,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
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

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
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
      className="m-auto w-[min(92vw,34rem)] rounded-2xl border border-[#DBD0BE] bg-[#FAF6EE] p-0 text-[#3A2E27] shadow-2xl dark:border-stone-800 dark:bg-[#191b1f] dark:text-stone-100"
    >
      {isOpen && (
        <TaskFormBody
          key={`${editingTask?.id ?? 'new'}-${initialQuadrant}`}
          headingId={headingId}
          initialQuadrant={initialQuadrant}
          editingTask={editingTask}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </dialog>
  );
}
