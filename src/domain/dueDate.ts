import type { DueStatus } from './types';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

export const DUE_SOON_DAYS = 3;

interface ParsedDateParts {
  year: number;
  month: number;
  day: number;
}

function parseDateParts(value: string): ParsedDateParts | null {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  // Verify calendar validity (e.g. rejects 2026-02-30 or non-leap Feb 29).
  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && parseDateParts(value) !== null;
}

/**
 * Returns today's local calendar date in YYYY-MM-DD format,
 * avoiding UTC conversion off-by-one bugs across timezones.
 */
export function getTodayLocalDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addCalendarDays(dateString: string, deltaDays: number): string {
  const parts = parseDateParts(dateString);
  if (!parts) {
    throw new RangeError(`Invalid YYYY-MM-DD date string: ${dateString}`);
  }
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + deltaDays));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utc.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes exact integer calendar day difference (targetDate - todayDate).
 * Uses UTC midnight of parsed calendar parts so DST transitions never skew day counts.
 */
export function diffCalendarDays(targetDate: string, todayDate: string): number | null {
  const target = parseDateParts(targetDate);
  const today = parseDateParts(todayDate);
  if (!target || !today) {
    return null;
  }

  const targetMs = Date.UTC(target.year, target.month - 1, target.day);
  const todayMs = Date.UTC(today.year, today.month - 1, today.day);
  return Math.round((targetMs - todayMs) / MS_PER_DAY);
}

export function getDueStatus(
  dueDate: string | null,
  todayDate: string = getTodayLocalDate(),
): DueStatus {
  if (!dueDate) {
    return 'none';
  }
  const diff = diffCalendarDays(dueDate, todayDate);
  if (diff === null) {
    return 'none';
  }
  if (diff < 0) {
    return 'overdue';
  }
  if (diff <= DUE_SOON_DAYS) {
    return 'due-soon';
  }
  return 'upcoming';
}

export function formatRelativeDueLabel(
  dueDate: string | null,
  todayDate: string = getTodayLocalDate(),
): string | null {
  if (!dueDate) {
    return null;
  }
  const parts = parseDateParts(dueDate);
  const diff = diffCalendarDays(dueDate, todayDate);
  if (!parts || diff === null) {
    return null;
  }

  if (diff < 0) {
    return `已逾期 ${Math.abs(diff)} 天`;
  }
  if (diff === 0) {
    return '今天到期';
  }
  if (diff === 1) {
    return '明天到期';
  }
  if (diff <= DUE_SOON_DAYS) {
    return `${diff} 天後到期`;
  }
  return `${parts.month}/${parts.day} 到期`;
}
