import { describe, expect, it } from 'vitest';
import {
  addCalendarDays,
  diffCalendarDays,
  formatRelativeDueLabel,
  getDueStatus,
  getTodayLocalDate,
  isValidDateString,
} from './dueDate';

describe('dueDate domain helpers', () => {
  it('validates strict YYYY-MM-DD calendar dates including leap years', () => {
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2026-12-23')).toBe(true);

    expect(isValidDateString('2026-02-29')).toBe(false);
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('2026/12/23')).toBe(false);
    expect(isValidDateString('')).toBe(false);
    expect(isValidDateString(null)).toBe(false);
  });

  it('formats local date components without UTC rollover', () => {
    const localLateNight = new Date(2026, 11, 23, 23, 55, 0);
    expect(getTodayLocalDate(localLateNight)).toBe('2026-12-23');
  });

  it('adds calendar days accurately across month and year boundaries', () => {
    expect(addCalendarDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addCalendarDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addCalendarDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('computes exact calendar day differences across DST transitions', () => {
    expect(diffCalendarDays('2026-03-09', '2026-03-07')).toBe(2);
    expect(diffCalendarDays('2026-11-02', '2026-10-31')).toBe(2);
    expect(diffCalendarDays('2026-12-20', '2026-12-23')).toBe(-3);
    expect(diffCalendarDays('invalid', '2026-12-23')).toBeNull();
  });

  it('classifies due status with 3-day due-soon threshold', () => {
    const today = '2026-12-23';
    expect(getDueStatus('2026-12-22', today)).toBe('overdue');
    expect(getDueStatus('2026-12-23', today)).toBe('due-soon');
    expect(getDueStatus('2026-12-24', today)).toBe('due-soon');
    expect(getDueStatus('2026-12-26', today)).toBe('due-soon');
    expect(getDueStatus('2026-12-27', today)).toBe('upcoming');
    expect(getDueStatus(null, today)).toBe('none');
    expect(getDueStatus('2026-02-30', today)).toBe('none');
  });

  it('formats Traditional Chinese relative due labels', () => {
    const today = '2026-12-23';
    expect(formatRelativeDueLabel('2026-12-21', today)).toBe('已逾期 2 天');
    expect(formatRelativeDueLabel('2026-12-23', today)).toBe('今天到期');
    expect(formatRelativeDueLabel('2026-12-24', today)).toBe('明天到期');
    expect(formatRelativeDueLabel('2026-12-26', today)).toBe('3 天後到期');
    expect(formatRelativeDueLabel('2026-12-30', today)).toBe('12/30 到期');
    expect(formatRelativeDueLabel(null, today)).toBeNull();
  });
});
