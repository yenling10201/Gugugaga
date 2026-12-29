import {
  BarChart3,
  CheckCircle2,
  Cloud,
  LayoutGrid,
  LogIn,
  LogOut,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import type { BoardStats } from '../domain/types';
import type { AuthController } from '../hooks/useAuth';
import type { ThemeMode } from '../storage/themeStorage';

export interface HeaderBarProps {
  stats: BoardStats;
  theme: ThemeMode;
  showStats: boolean;
  auth: AuthController;
  isCloudSyncing: boolean;
  onToggleStats: () => void;
  onOpenCompleted: () => void;
  onToggleTheme: () => void;
  onAddClick: () => void;
}

export function HeaderBar({
  stats,
  theme,
  showStats,
  auth,
  isCloudSyncing,
  onToggleStats,
  onOpenCompleted,
  onToggleTheme,
  onAddClick,
}: HeaderBarProps) {
  const userLabel =
    auth.user?.displayName || auth.user?.email || '已登入使用者';

  return (
    <header className="sticky top-0 z-20 border-b border-[#DFD4C3] bg-[#F3ECE1]/92 backdrop-blur-md dark:border-stone-800/80 dark:bg-[#111214]/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5A3F2E] text-[#FAF6EE] shadow-xs dark:bg-stone-100 dark:text-stone-900">
            <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[#3A2E27] dark:text-stone-100">
                Gugugaga 四象限任務管理
              </h1>
              {auth.user && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#BFD3C2] bg-[#E3EDE4] px-2 py-0.5 text-[11px] font-medium text-[#325438] dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <Cloud className="h-3 w-3" aria-hidden="true" />
                  <span>{isCloudSyncing ? '同步中…' : '雲端已同步'}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#6E5D50] dark:text-stone-400">
              依緊急與重要程度聚焦待辦，跨裝置即時同步
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleStats}
            aria-expanded={showStats}
            className={[
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:focus-visible:outline-stone-100',
              showStats
                ? 'border-[#5A3F2E] bg-[#5A3F2E] text-[#FAF6EE] hover:bg-[#493224] dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white'
                : 'border-[#DDD2C0] bg-[#FAF6EE] text-[#4E3F35] hover:bg-[#EFE6D8] dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800',
            ].join(' ')}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>統計</span>
          </button>

          <button
            type="button"
            onClick={onOpenCompleted}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD2C0] bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#4E3F35] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-stone-100"
          >
            <CheckCircle2
              className="h-3.5 w-3.5 text-[#5A7E60] dark:text-[#8CB393]"
              aria-hidden="true"
            />
            <span>已完成</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#ECE3D4] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#4E3F35] dark:bg-stone-800 dark:text-stone-200">
              {stats.totalCompleted}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切換為淺色模式' : '切換為深色模式'}
            title={theme === 'dark' ? '切換為淺色模式' : '切換為深色模式'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDD2C0] bg-[#FAF6EE] text-[#4E3F35] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-stone-100"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {auth.user ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-[#DDD2C0] bg-[#FAF6EE] px-2.5 py-1.5 dark:border-stone-800 dark:bg-stone-900">
              <span
                className="max-w-[120px] truncate text-xs font-medium text-[#4E3F35] dark:text-stone-200"
                title={auth.user.email ?? userLabel}
              >
                {userLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  void auth.signOut();
                }}
                aria-label="登出帳號"
                title="登出帳號"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#6E5D50] transition-colors hover:bg-[#EFE6D8] hover:text-[#3A2E27] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A3F2E] dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={auth.signingIn}
              onClick={() => {
                void auth.signIn();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD2C0] bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#4E3F35] transition-colors hover:bg-[#EFE6D8] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{auth.signingIn ? '登入中…' : '登入同步'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5A3F2E] px-3.5 py-2 text-sm font-semibold text-[#FAF6EE] shadow-xs transition-colors hover:bg-[#493224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A3F2E] dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white dark:focus-visible:outline-stone-100"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>新增任務</span>
          </button>
        </div>
      </div>
    </header>
  );
}
