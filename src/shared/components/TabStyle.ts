import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/useAppTheme';
import { useGlassStyle } from './GlassSurface';

export function useTabStyle() {
  const theme = useAppTheme();
  const surface = useGlassStyle(false, 'glassNavigation');
  const insets = useSafeAreaInsets();
  const compact = useWindowDimensions().width < 360;
  return {
    tabBarActiveTintColor: theme.colors.accentText,
    tabBarInactiveTintColor: theme.colors.textMuted,
    tabBarStyle: {
      ...surface,
      borderRadius: theme.glass.navigationRadius,
      marginHorizontal: compact ? theme.spacing[1] : theme.spacing[2],
      marginBottom: insets.bottom + theme.spacing[2],
      height: 68,
      paddingBottom: 0,
      paddingTop: theme.spacing[1],
    },
    tabBarItemStyle: { minHeight: theme.touchTarget },
    tabBarLabelStyle: { fontSize: compact ? 12 : theme.typography.label, fontWeight: '700' as const },
  };
}
