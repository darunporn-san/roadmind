import { createContext, createElement, useContext, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, type Theme } from './tokens';

export type ThemeMode = 'light' | 'dark' | 'system';

const ThemeContext = createContext<{
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
} | null>(null);

export function AppThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>('system');
  return createElement(ThemeContext.Provider, { value: { mode, setMode } }, children);
}

export function useThemePreference() {
  const preference = useContext(ThemeContext);
  if (!preference) throw new Error('AppThemeProvider is required');
  return preference;
}

export function useAppTheme(): Theme {
  const mode = useContext(ThemeContext)?.mode ?? 'system';
  const system = useColorScheme();
  return (mode === 'system' ? system : mode) === 'dark' ? darkTheme : lightTheme;
}
