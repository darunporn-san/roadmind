import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, type Theme } from './tokens';

export function useAppTheme(): Theme {
  return useColorScheme() === 'dark' ? darkTheme : lightTheme;
}