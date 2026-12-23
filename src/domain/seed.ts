import { addCalendarDays, getTodayLocalDate } from './dueDate';
import type { Task } from './types';

export function createSampleTasks(
  todayDate: string = getTodayLocalDate(),
  nowIso: string = new Date().toISOString(),
): Task[] {
  return [
    {
      id: 'sample-q1',
      title: '完成本週核心專案交付簡報',
      notes: '確認數據與風險清單後寄給主管審閱。',
      quadrant: 'q1',
      dueDate: todayDate,
      tags: ['工作', '高優先'],
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
    },
    {
      id: 'sample-q2',
      title: '規劃下個月運動與讀書固定時段',
      notes: '每週預留三次 45 分鐘深度時間，避免被雜務壓縮。',
      quadrant: 'q2',
      dueDate: addCalendarDays(todayDate, 5),
      tags: ['自我成長', '健康'],
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
    },
    {
      id: 'sample-q3',
      title: '回覆行政表單與訂購辦公室用品',
      notes: '設定 15 分鐘計時批次處理，或請夥伴協助彙整。',
      quadrant: 'q3',
      dueDate: addCalendarDays(todayDate, 2),
      tags: ['行政'],
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
    },
    {
      id: 'sample-q4',
      title: '整理手機截圖與書籤資料夾',
      notes: '有空再做即可，不佔用高專注黃金時段。',
      quadrant: 'q4',
      dueDate: null,
      tags: ['生活'],
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
    },
  ];
}
