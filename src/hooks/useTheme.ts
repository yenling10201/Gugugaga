import { useCallback, useEffect, useState } from 'react';
import type { StorageLike } from '../storage/taskStorage';
import { loadTheme, saveTheme, type ThemeMode } from '../storage/themeStorage';

export function useTheme(storage?: StorageLike | null) {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme(storage));

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    saveTheme(theme, storage);
  }, [theme, storage]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
