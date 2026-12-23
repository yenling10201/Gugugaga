import { Search, Tag, X } from 'lucide-react';
import type { BoardStats, DueFilterValue, TaskFilter } from '../domain/types';

export interface FilterBarProps {
  filter: TaskFilter;
  availableTags: readonly string[];
  stats: BoardStats;
  visibleActiveCount: number;
  onChange: (next: TaskFilter) => void;
  onReset: () => void;
}

const DUE_FILTER_OPTIONS: readonly { value: DueFilterValue; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'overdue', label: '已逾期' },
  { value: 'due-soon', label: '3 天內到期' },
  { value: 'has-due', label: '有到期日' },
];

export function FilterBar({
  filter,
  availableTags,
  stats,
  visibleActiveCount,
  onChange,
  onReset,
}: FilterBarProps) {
  const isFiltered =
    filter.query.trim().length > 0 ||
    filter.tag !== null ||
    filter.due !== 'all';

  return (
    <section
      aria-label="搜尋與篩選條件"
      className="space-y-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-stone-800 dark:bg-[#191b1f]"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-stone-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filter.query}
            onChange={(event) =>
              onChange({ ...filter, query: event.target.value })
            }
            placeholder="搜尋任務標題、備註或標籤…"
            aria-label="搜尋任務"
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-9 pl-9 text-sm text-stone-900 placeholder:text-stone-400 transition-colors focus:border-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/15 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-300 dark:focus:bg-stone-950"
          />
          {filter.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filter, query: '' })}
              aria-label="清除搜尋關鍵字"
              className="absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-stone-400 hover:bg-stone-200 hover:text-stone-700 dark:hover:bg-stone-700 dark:hover:text-stone-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="到期狀態篩選"
        >
          {DUE_FILTER_OPTIONS.map((option) => {
            const active = filter.due === option.value;
            const badgeCount =
              option.value === 'overdue'
                ? stats.overdueCount
                : option.value === 'due-soon'
                  ? stats.dueSoonCount
                  : 0;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...filter, due: option.value })}
                className={[
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:focus-visible:outline-stone-100',
                  active
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800',
                ].join(' ')}
              >
                <span>{option.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={[
                      'inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums',
                      active
                        ? 'bg-white/20 text-white dark:bg-stone-900/20 dark:text-stone-900'
                        : option.value === 'overdue'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
                    ].join(' ')}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {(availableTags.length > 0 || isFiltered) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5 dark:border-stone-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableTags.length > 0 && (
              <>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 dark:text-stone-400">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  標籤：
                </span>
                {availableTags.map((tag) => {
                  const selected = filter.tag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onChange({ ...filter, tag: selected ? null : tag })
                      }
                      className={[
                        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 dark:focus-visible:outline-stone-100',
                        selected
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                          : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800',
                      ].join(' ')}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </>
            )}
          </div>

          {isFiltered && (
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span className="tabular-nums">
                顯示 <strong className="text-stone-800 dark:text-stone-200">{visibleActiveCount}</strong> / {stats.totalActive} 筆待辦
              </span>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>清除篩選</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
