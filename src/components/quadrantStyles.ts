import type { DueStatus, QuadrantId } from '../domain/types';

export interface QuadrantVisualTokens {
  dotClass: string;
  badgeClass: string;
  actionPillClass: string;
  dropRingClass: string;
  selectedCardClass: string;
}

export const QUADRANT_STYLES: Record<QuadrantId, QuadrantVisualTokens> = {
  q1: {
    dotClass: 'bg-rose-600 dark:bg-rose-400',
    badgeClass:
      'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-900',
    actionPillClass:
      'bg-rose-600/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
    dropRingClass:
      'ring-2 ring-rose-500/70 bg-rose-50/40 dark:bg-rose-950/25',
    selectedCardClass:
      'border-rose-500 bg-rose-50/60 dark:border-rose-400 dark:bg-rose-950/40',
  },
  q2: {
    dotClass: 'bg-sky-600 dark:bg-sky-400',
    badgeClass:
      'bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-900',
    actionPillClass:
      'bg-sky-600/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
    dropRingClass:
      'ring-2 ring-sky-500/70 bg-sky-50/40 dark:bg-sky-950/25',
    selectedCardClass:
      'border-sky-500 bg-sky-50/60 dark:border-sky-400 dark:bg-sky-950/40',
  },
  q3: {
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-900',
    actionPillClass:
      'bg-amber-600/10 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
    dropRingClass:
      'ring-2 ring-amber-500/70 bg-amber-50/40 dark:bg-amber-950/25',
    selectedCardClass:
      'border-amber-500 bg-amber-50/60 dark:border-amber-400 dark:bg-amber-950/40',
  },
  q4: {
    dotClass: 'bg-stone-500 dark:bg-stone-400',
    badgeClass:
      'bg-stone-100 text-stone-700 border-stone-200/80 dark:bg-stone-800/80 dark:text-stone-200 dark:border-stone-700',
    actionPillClass:
      'bg-stone-500/10 text-stone-700 dark:bg-stone-400/15 dark:text-stone-300',
    dropRingClass:
      'ring-2 ring-stone-500/70 bg-stone-100/60 dark:bg-stone-800/40',
    selectedCardClass:
      'border-stone-500 bg-stone-100/80 dark:border-stone-400 dark:bg-stone-800/60',
  },
};

export const DUE_STATUS_STYLES: Record<Exclude<DueStatus, 'none'>, string> = {
  overdue:
    'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-900/80',
  'due-soon':
    'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-900/80',
  upcoming:
    'bg-stone-100 text-stone-600 border-stone-200/80 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
};
