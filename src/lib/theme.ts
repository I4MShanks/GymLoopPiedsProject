import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemeId = 'dark' | 'light' | 'clean' | 'clean-dark' | 'ocean' | 'sunset';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  hint: string;
  mode: 'dark' | 'light';
  /** Plain themes drop the pixel fonts, the arcade effects and the arcade words. */
  plain: boolean;
  /** Preview colours: background, card, main, second */
  swatch: [string, string, string, string];
}

/* Colours live in index.css under html[data-theme="..."].
   index.html repeats the id list so the right theme shows before React loads. */
export const THEMES: ThemeOption[] = [
  { id: 'dark', name: 'Arcade Night', hint: 'Black and yellow', mode: 'dark', plain: false, swatch: ['#000000', '#1E1C10', '#FFD600', '#FF2E2E'] },
  { id: 'light', name: 'Arcade Day', hint: 'Cream and yellow', mode: 'light', plain: false, swatch: ['#FFFBEA', '#FFFFFF', '#FFD600', '#2121DE'] },
  { id: 'clean', name: 'Clean', hint: 'White and pastels', mode: 'light', plain: true, swatch: ['#FFFFFF', '#D3F1DE', '#1B6B3F', '#2456B8'] },
  { id: 'clean-dark', name: 'Clean Dark', hint: 'Easy on the eyes', mode: 'dark', plain: true, swatch: ['#0F1512', '#24312A', '#4ADE80', '#FBBF24'] },
  { id: 'ocean', name: 'Ocean', hint: 'Deep blue', mode: 'dark', plain: true, swatch: ['#071521', '#193750', '#38BDF8', '#5EEAD4'] },
  { id: 'sunset', name: 'Sunset', hint: 'Warm orange', mode: 'light', plain: true, swatch: ['#FFF8F3', '#FFE4D3', '#C2410C', '#9D174D'] },
];

/** True while a plain theme is on. App.tsx provides it. */
export const PlainTheme = createContext(false);

/** The arcade themes keep their game words, the plain themes say the same thing simply:
    say('PRESS START', 'Get started') */
export const useSay = () => {
  const plain = useContext(PlainTheme);
  return useCallback(<T>(arcade: T, everyday: T): T => (plain ? everyday : arcade), [plain]);
};

const KEY = 'gymloop-theme';

const initial = (): ThemeId => {
  try {
    const saved = THEMES.find((t) => t.id === localStorage.getItem(KEY));
    if (saved) return saved.id;
  } catch {
    /* storage unavailable */
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};

export function useTheme(): [ThemeOption, (id: ThemeId) => void] {
  const [id, setId] = useState<ThemeId>(initial);
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0];
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.classList.toggle('light', theme.mode === 'light');
    root.classList.toggle('dark', theme.mode === 'dark');
    root.classList.toggle('plain', theme.plain);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.swatch[0]);
    try {
      localStorage.setItem(KEY, theme.id);
    } catch {
      /* ignore */
    }
  }, [theme]);
  return [theme, setId];
}
