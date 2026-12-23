import { AlertCircle, CheckCircle2, Clock, Target } from 'lucide-react';
import { QUADRANTS } from '../domain/quadrants';
import type { BoardStats, QuadrantId } from '../domain/types';

export interface StatsPanelProps {
  stats: BoardStats;
}

const BAR_COLORS: Record<QuadrantId, string> = {
  q1: 'bg-rose-500 dark:bg-rose-400',
  q2: 'bg-sky-500 dark:bg-sky-400',
  q3: 'bg-amber-500 dark:bg-amber-400',
  q4: 'bg-stone-400 dark:bg-stone-500',
};

function getBalanceInsight(stats: BoardStats): string {
  if (stats.totalActive === 0) {
    return stats.totalCompleted > 0
      ? '所有待辦都已完成，現在可以安心規劃下一批 Q2 長期目標。'
      : '尚無進行中任務，先從最重要的 1～2 件事開始排入象限吧。';
  }
  if (stats.overdueCount > 0) {
    return `目前有 ${stats.overdueCount} 筆任務已逾期，建議優先處理或重新評估截止日期。`;
  }
  if (stats.byQuadrant.q1.sharePercent >= 50) {
    return 'Q1 緊急且重要佔比較高，完成救火後記得為 Q2 預留防範未然的專注時段。';
  }
  if (stats.byQuadrant.q2.sharePercent >= 35) {
    return 'Q2 重要不緊急佔比健康，正把主力投入在高槓桿長期成長上。';
  }
  if (stats.byQuadrant.q3.sharePercent + stats.byQuadrant.q4.sharePercent >= 60) {
    return '目前低重要度事項（Q3＋Q4）偏多，建議試著委派、批次消化或直接捨棄。';
  }
  return '四象限分佈均衡，先清空 Q1 急件，再穩定推進 Q2 核心目標。';
}

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <section
      aria-label="四象限任務分佈統計"
      className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-stone-800 dark:bg-[#191b1f]"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
              <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                <span>進行中待辦</span>
              </div>
              <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                {stats.totalActive}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
              <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>完成率</span>
              </div>
              <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                {stats.completionRatePercent}%
              </p>
              <p className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400">
                已完成 {stats.totalCompleted} / {stats.totalTasks}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
              <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>已逾期</span>
              </div>
              <p className="mt-1 text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-300">
                {stats.overdueCount}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
              <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3 天內到期</span>
              </div>
              <p className="mt-1 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {stats.dueSoonCount}
              </p>
            </div>
          </div>

          <p className="rounded-xl bg-stone-100/80 px-3 py-2 text-xs leading-relaxed text-stone-600 dark:bg-stone-800/70 dark:text-stone-300">
            {getBalanceInsight(stats)}
          </p>
        </div>

        <div className="flex flex-col justify-between space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              各象限待辦分佈
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              以進行中任務計算佔比
            </span>
          </div>

          <div className="space-y-3">
            {QUADRANTS.map((quadrant) => {
              const qStat = stats.byQuadrant[quadrant.id];
              return (
                <div key={quadrant.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-700 dark:text-stone-200">
                      {quadrant.code}・{quadrant.title}
                      <span className="ml-1.5 text-stone-400 dark:text-stone-500">
                        （{quadrant.actionLabel}）
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums text-stone-700 dark:text-stone-200">
                      {qStat.activeCount} 筆 · {qStat.sharePercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${BAR_COLORS[quadrant.id]}`}
                      style={{ width: `${qStat.sharePercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
