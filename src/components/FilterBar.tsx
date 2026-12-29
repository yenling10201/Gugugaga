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
      className="space-y-3 rounded-2xl border border-[#DFD5C5] bg-[#FAF6EE] p-3.5 shadow-[0_1px_2px_rgba(74,54,42,0.05)] dark:border-stone-800 dark:bg-[#191b1f]"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8A796B] dark:text-stone-500"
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
            className="w-full rounded-xl border border-[#DDD2C0] bg-[#F4EDE2] py-2 pr-9 pl-9 text-sm text-[#3A2E27] placeholder:text-[#8A796B] transition-colors focus:border-[#6D4D39] focus:bg-[#FAF6EE] focus:outline-none focus:ring-2 focus:ring-[#6D4D39]/20 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-300 dark:focus:bg-stone-950"
          />
          {filter.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filter, query: '' })}
              aria-label="清除搜尋關鍵字"
              className="absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-[#8A796B] hover:bg-[#E5DAC8] hover:text-[#3A2E27] dark:hover:bg-stone-700 dark:hover:text-stone-200"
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
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:focus-visible:outline-stone-100',
                  active
                    ? 'border-[#5A3F2E] bg-[#5A3F2E] text-[#FAF6EE] dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                    : 'border-[#DDD2C0] bg-[#F3ECE1] text-[#524339] hover:bg-[#EAE0D0] hover:text-[#3A2E27] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800',
                ].join(' ')}
              >
                <span>{option.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={[
                      'inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums',
                      active
                        ? 'bg-[#FAF6EE]/20 text-[#FAF6EE] dark:bg-stone-900/20 dark:text-stone-900'
                        : option.value === 'overdue'
                          ? 'bg-[#F3DDE0] text-[#8B323D] dark:bg-[#4A2026] dark:text-[#F2BCC2]'
                          : 'bg-[#F2E3D3] text-[#7A491D] dark:bg-[#3F2916] dark:text-[#F0CCA8]',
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8DFD0] pt-2.5 dark:border-stone-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableTags.length > 0 && (
              <>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E5D50] dark:text-stone-400">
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
                        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:focus-visible:outline-stone-100',
                        selected
                          ? 'border-[#5A3F2E] bg-[#5A3F2E] text-[#FAF6EE] dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                          : 'border-[#DDD2C0] bg-[#F3ECE1] text-[#524339] hover:bg-[#EAE0D0] hover:text-[#3A2E27] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800',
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
            <div className="flex items-center gap-2 text-xs text-[#6E5D50] dark:text-stone-400">
              <span className="tabular-nums">
                顯示 <strong className="text-[#3A2E27] dark:text-stone-200">{visibleActiveCount}</strong> / {stats.totalActive} 筆待辦
              </span>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 rounded-md border border-[#DDD2C0] bg-[#F4EDE2] px-2 py-1 font-medium text-[#4E3F35] transition-colors hover:bg-[#EAE0D0] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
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
