import { SettingsProvider } from '@/shared/settings/state';
import { PlanningProvider } from '@/shared/planning/state';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppThemeProvider, useAppTheme } from '@/shared/theme/useAppTheme';
import { TripProvider } from '@/shared/intelligence/TripState';
import { GlassProvider } from '@/shared/components/GlassSurface';

export default function RootLayout() {
  return <AppThemeProvider><SettingsProvider><PlanningProvider><TripProvider><GlassProvider><ThemedLayout /></GlassProvider></TripProvider></PlanningProvider></SettingsProvider></AppThemeProvider>;
}

function ThemedLayout() {
  const theme = useAppTheme();
  const base = theme.dark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      primary: theme.colors.accentText,
      border: theme.colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <SafeAreaProvider>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
          }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
