import type { StorageLike } from './taskStorage';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'gugugaga.theme.v1';

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function loadTheme(
  storage: StorageLike | null = getDefaultStorage(),
  prefersDark: boolean = getSystemPrefersDark(),
): ThemeMode {
  if (storage) {
    try {
      const saved = storage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // Ignore storage read failures and fall back to system preference.
    }
  }
  return prefersDark ? 'dark' : 'light';
}

export function saveTheme(
  theme: ThemeMode,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
