import { useCallback, useEffect, useState } from 'react';
import type { StorageLike } from '../storage/taskStorage';
import {
  loadTheme,
  saveTheme,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from '../storage/themeStorage';

export function useTheme(storage?: StorageLike | null) {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme(storage));

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;

    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme);
    }

    saveTheme(theme, storage);
  }, [theme, storage]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === THEME_STORAGE_KEY &&
        (event.newValue === 'light' || event.newValue === 'dark')
      ) {
        setTheme(event.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
