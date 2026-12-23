import type { QuadrantId, QuadrantMeta } from './types';

export const QUADRANT_IDS: readonly QuadrantId[] = ['q1', 'q2', 'q3', 'q4'];

export const QUADRANTS: readonly QuadrantMeta[] = [
  {
    id: 'q1',
    code: 'Q1',
    title: '緊急且重要',
    actionLabel: '立刻做',
    description: '高價值且有急迫截止點，優先投入專注力完成。',
    urgencyLabel: '緊急',
    importanceLabel: '重要',
  },
  {
    id: 'q2',
    code: 'Q2',
    title: '重要但不緊急',
    actionLabel: '排程做',
    description: '長期成長與高槓桿目標，主動安排固定時間推進。',
    urgencyLabel: '不緊急',
    importanceLabel: '重要',
  },
  {
    id: 'q3',
    code: 'Q3',
    title: '緊急但不重要',
    actionLabel: '委派／簡化',
    description: '容易打斷節奏的雜務，盡量委派、限時處理或批次消化。',
    urgencyLabel: '緊急',
    importanceLabel: '不重要',
  },
  {
    id: 'q4',
    code: 'Q4',
    title: '不急也不重要',
    actionLabel: '延後／刪除',
    description: '低價值干擾事項，先暫存觀察或果斷捨棄。',
    urgencyLabel: '不緊急',
    importanceLabel: '不重要',
  },
];

export const QUADRANT_MAP: Record<QuadrantId, QuadrantMeta> = {
  q1: QUADRANTS[0]!,
  q2: QUADRANTS[1]!,
  q3: QUADRANTS[2]!,
  q4: QUADRANTS[3]!,
};

export function isQuadrantId(value: unknown): value is QuadrantId {
  return value === 'q1' || value === 'q2' || value === 'q3' || value === 'q4';
}
