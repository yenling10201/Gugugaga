import {
  BarChart3,
  CheckCircle2,
  LayoutGrid,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import type { BoardStats } from '../domain/types';
import type { ThemeMode } from '../storage/themeStorage';

export interface HeaderBarProps {
  stats: BoardStats;
  theme: ThemeMode;
  showStats: boolean;
  onToggleStats: () => void;
  onOpenCompleted: () => void;
  onToggleTheme: () => void;
  onAddClick: () => void;
}

export function HeaderBar({
  stats,
  theme,
  showStats,
  onToggleStats,
  onOpenCompleted,
  onToggleTheme,
  onAddClick,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#f6f6f3]/90 backdrop-blur-md dark:border-stone-800/80 dark:bg-[#111214]/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white shadow-xs dark:bg-stone-100 dark:text-stone-900">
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
          <button
            type="button"
            onClick={onToggleStats}
            aria-expanded={showStats}
            className={[
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:focus-visible:outline-stone-100',
              showStats
                ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800',
            ].join(' ')}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>統計</span>
          </button>

          <button
            type="button"
            onClick={onOpenCompleted}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-stone-100"
          >
            <CheckCircle2
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>已完成</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-stone-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-stone-700 dark:bg-stone-800 dark:text-stone-200">
              {stats.totalCompleted}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切換為淺色模式' : '切換為深色模式'}
            title={theme === 'dark' ? '切換為淺色模式' : '切換為深色模式'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-stone-100"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white dark:focus-visible:outline-stone-100"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>新增任務</span>
          </button>
        </div>
      </div>
    </header>
  );
}
