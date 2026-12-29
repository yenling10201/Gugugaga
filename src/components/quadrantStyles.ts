import type { DueStatus, QuadrantId } from '../domain/types';

export interface QuadrantVisualTokens {
  dotClass: string;
  barClass: string;
  badgeClass: string;
  actionPillClass: string;
  dropRingClass: string;
  selectedCardClass: string;
}

export const QUADRANT_STYLES: Record<QuadrantId, QuadrantVisualTokens> = {
  q1: {
    dotClass: 'bg-[#C66D76] dark:bg-[#DF8A93]',
    barClass: 'bg-[#C66D76] dark:bg-[#DF8A93]',
    badgeClass:
      'bg-[#F3DDE0] text-[#7D2E38] border-[#DFB6BC] dark:bg-[#4A2026]/70 dark:text-[#F2BCC2] dark:border-[#7A353E]',
    actionPillClass: 'hl-mark hl-mark-q1 text-[#7D2E38] dark:text-[#F2BCC2]',
    dropRingClass:
      'ring-2 ring-[#C66D76]/65 bg-[#F4E4E6]/80 dark:ring-[#DF8A93]/70 dark:bg-[#4A2026]/30',
    selectedCardClass:
      'border-[#C66D76] bg-[#F5E4E6]/75 dark:border-[#DF8A93] dark:bg-[#4A2026]/45',
  },
  q2: {
    dotClass: 'bg-[#6E8F74] dark:bg-[#8CB393]',
    barClass: 'bg-[#6E8F74] dark:bg-[#8CB393]',
    badgeClass:
      'bg-[#E2ECE3] text-[#2E4D35] border-[#BED1C1] dark:bg-[#1E3624]/70 dark:text-[#C0DFC5] dark:border-[#395D41]',
    actionPillClass: 'hl-mark hl-mark-q2 text-[#2E4D35] dark:text-[#C0DFC5]',
    dropRingClass:
      'ring-2 ring-[#6E8F74]/65 bg-[#E6EFE7]/80 dark:ring-[#8CB393]/70 dark:bg-[#1E3624]/30',
    selectedCardClass:
      'border-[#6E8F74] bg-[#E6EFE7]/75 dark:border-[#8CB393] dark:bg-[#1E3624]/45',
  },
  q3: {
    dotClass: 'bg-[#B67B48] dark:bg-[#D49B68]',
    barClass: 'bg-[#B67B48] dark:bg-[#D49B68]',
    badgeClass:
      'bg-[#F2E3D3] text-[#6E421B] border-[#DEC1A4] dark:bg-[#3F2916]/70 dark:text-[#F0CCA8] dark:border-[#6E4826]',
    actionPillClass: 'hl-mark hl-mark-q3 text-[#6E421B] dark:text-[#F0CCA8]',
    dropRingClass:
      'ring-2 ring-[#B67B48]/65 bg-[#F4E7D9]/80 dark:ring-[#D49B68]/70 dark:bg-[#3F2916]/30',
    selectedCardClass:
      'border-[#B67B48] bg-[#F4E7D9]/75 dark:border-[#D49B68] dark:bg-[#3F2916]/45',
  },
  q4: {
    dotClass: 'bg-[#8F857A] dark:bg-[#A39A90]',
    barClass: 'bg-[#8F857A] dark:bg-[#A39A90]',
    badgeClass:
      'bg-[#E7E1D8] text-[#4E463F] border-[#D0C7BC] dark:bg-[#2C2926]/80 dark:text-[#D7D1CA] dark:border-[#4A453F]',
    actionPillClass: 'hl-mark hl-mark-q4 text-[#4E463F] dark:text-[#D7D1CA]',
    dropRingClass:
      'ring-2 ring-[#8F857A]/65 bg-[#EAE4DC]/85 dark:ring-[#A39A90]/70 dark:bg-[#2C2926]/45',
    selectedCardClass:
      'border-[#8F857A] bg-[#EAE4DC]/80 dark:border-[#A39A90] dark:bg-[#2C2926]/60',
  },
};

export const DUE_STATUS_STYLES: Record<Exclude<DueStatus, 'none'>, string> = {
  overdue:
    'bg-[#F5E0E2] text-[#8B323D] border-[#DFB5BA] dark:bg-[#4A2026]/70 dark:text-[#F2BCC2] dark:border-[#7A353E]',
  'due-soon':
    'bg-[#F4E5D2] text-[#7A491D] border-[#DFC09C] dark:bg-[#3F2916]/70 dark:text-[#F0CCA8] dark:border-[#6E4826]',
  upcoming:
    'bg-[#EAE3D7] text-[#5B4F45] border-[#D7CCB9] dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
};
