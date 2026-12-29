import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '@/shared/theme/useAppTheme';

type ScreenProps = PropsWithChildren<{
  style?: ViewStyle;
  tabbed?: boolean;
}>;

export function Screen({ children, style, tabbed = false }: ScreenProps) {
  const theme = useAppTheme();

  return (
    <SafeAreaView edges={tabbed ? ['top', 'left', 'right'] : undefined} style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.content, { padding: theme.spacing[3] }, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});