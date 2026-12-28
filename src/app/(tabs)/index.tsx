import { Text } from 'react-native';

import { FoundationPlaceholder } from '@/shared/components/FoundationPlaceholder';
import { Screen } from '@/shared/components/Screen';
import { useAppTheme } from '@/shared/theme/useAppTheme';

export default function HomeScreen() {
  const theme = useAppTheme();

  return (
    <Screen>
      <FoundationPlaceholder title="RoadMind" description="Foundation ready" />
      {__DEV__ ? (
        <Text style={{ color: theme.colors.textMuted, fontSize: theme.typography.label }}>
          Phase 1 foundation · Development build
        </Text>
      ) : null}
    </Screen>
  );
}