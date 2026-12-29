import { ActivityIndicator, Text, View } from 'react-native';

import { useAppTheme } from '@/shared/theme/useAppTheme';
import { GlassSurface } from './GlassSurface';
import { Icon } from './Icon';

type Status = 'ready' | 'error' | 'empty' | 'loading';

export function Feedback({ status, label }: { status: Status; label: string }) {
  const { colors, typography, spacing } = useAppTheme();
  const palette = {
    ready: colors.successText,
    error: colors.dangerText,
    empty: colors.textMuted,
    loading: colors.accentText,
  };
  const color = palette[status];
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityState={{ busy: status === 'loading' }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
      {status === 'loading' ? (
        <ActivityIndicator color={color} />
      ) : (
        <Icon name={status === 'ready' ? 'check' : status} color={color} />
      )}
      <Text style={{ flexShrink: 1, color, fontSize: typography.body }}>{label}</Text>
    </View>
  );
}

export function GlassStatusPill({ label, status }: { label: string; status: Status }) {
  const { spacing, glass } = useAppTheme();
  return (
    <GlassSurface style={{ alignSelf: 'flex-start', padding: spacing[2], borderRadius: glass.sheetRadius }}>
      <Feedback status={status} label={label} />
    </GlassSurface>
  );
}