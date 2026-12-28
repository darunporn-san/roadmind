import { Tabs } from 'expo-router';

import { useAppTheme } from '@/shared/theme/useAppTheme';

export default function TabLayout() {
  const theme = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          minHeight: theme.touchTarget,
        },
        tabBarLabelStyle: {
          fontSize: theme.typography.label,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarAccessibilityLabel: 'Home' }} />
      <Tabs.Screen name="drive" options={{ title: 'Drive', tabBarAccessibilityLabel: 'Drive' }} />
      <Tabs.Screen name="routes" options={{ title: 'Routes', tabBarAccessibilityLabel: 'Routes' }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarAccessibilityLabel: 'History' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarAccessibilityLabel: 'Profile' }} />
    </Tabs>
  );
}