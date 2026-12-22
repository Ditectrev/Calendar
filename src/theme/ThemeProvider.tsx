import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { readTheme, writeTheme } from '@/storage/local';
import type { ThemeChoice } from '@/model/types';
import { dark, light, type Palette } from '@/theme/tokens';

type ThemeValue = {
  choice: ThemeChoice;
  setChoice: (choice: ThemeChoice) => void;
  resolved: 'light' | 'dark';
  colors: Palette;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [choice, setChoiceState] = useState<ThemeChoice>(() => readTheme());

  const setChoice = (next: ThemeChoice) => {
    setChoiceState(next);
    writeTheme(next);
  };

  const resolved = choice === 'system' ? (system === 'dark' ? 'dark' : 'light') : choice;
  const colors = resolved === 'dark' ? dark : light;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.body.style.backgroundColor = colors.bg;
    document.body.style.margin = '0';
    document.body.style.fontFamily = 'Fraunces, serif';
    const id = 'daily-plan-focus';
    let style = document.getElementById(id);
    if (!style) {
      style = document.createElement('style');
      style.id = id;
      document.head.appendChild(style);
    }
    style.textContent = [
      '[role="button"]:focus-visible,',
      '[role="tab"]:focus-visible,',
      '[role="radio"]:focus-visible,',
      '[role="checkbox"]:focus-visible,',
      'input:focus-visible,',
      'textarea:focus-visible {',
      `outline: 3px solid ${colors.accent} !important;`,
      'outline-offset: 3px;',
      '}',
    ].join('\n');
  }, [colors.accent, colors.bg]);

  const value = useMemo(() => ({ choice, setChoice, resolved, colors }), [choice, resolved, colors]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside ThemeProvider');
  return value;
}
