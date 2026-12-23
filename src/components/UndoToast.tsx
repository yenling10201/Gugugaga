import { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { UndoEntry } from '../domain/types';

export interface UndoToastProps {
  entry: UndoEntry | null;
  onUndo: () => void;
  onDismiss: () => void;
  autoDismissMs?: number;
}

export function UndoToast({
  entry,
  onUndo,
  onDismiss,
  autoDismissMs = 5000,
}: UndoToastProps) {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!entry || isPaused) {
      return;
    }
    const timer = window.setTimeout(() => {
      onDismiss();
    }, autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [entry, isPaused, autoDismissMs, onDismiss]);

  return (
    <div
      role="region"
      aria-label="操作通知"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
    >
      <div aria-live="polite" className="sr-only">
        {entry ? `${entry.message}。可使用復原按鈕取消剛才的操作。` : ''}
      </div>

      {entry && (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsPaused(false);
            }
          }}
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-stone-700/80 bg-stone-900 px-4 py-2.5 text-sm text-stone-100 shadow-lg dark:border-stone-700 dark:bg-stone-800"
        >
          <span className="truncate font-medium">{entry.message}</span>
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/12 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>復原</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="關閉通知"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-stone-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
