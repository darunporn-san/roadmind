import type { PropsWithChildren } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { messages } from '@/shared/strings';
import { useAppTheme } from '@/shared/theme/useAppTheme';
import { Icon, type IconName } from './Icon';

import { GlassSurface } from './GlassSurface';

export function GlassCard({ children }: PropsWithChildren) {
  const { spacing } = useAppTheme();
  return (
    <GlassSurface style={{ padding: spacing[3], gap: spacing[2] }}>
      {children}
    </GlassSurface>
  );
}

export function GlassBottomSheet({ children }: PropsWithChildren) {
  const { glass, spacing } = useAppTheme();
  return (
    <GlassSurface variant="glassBottomSheet" style={{ marginTop: 'auto', borderRadius: glass.sheetRadius, padding: spacing[3], gap: spacing[2] }}>
      {children}
    </GlassSurface>
  );
}

export function MapOverlay({ children }: PropsWithChildren) {
  const { spacing } = useAppTheme();
  return (
    <View style={{ position: 'absolute', top: spacing[3], left: spacing[3], right: spacing[3], gap: spacing[3] }}>
      {children}
    </View>
  );
}

export function SpeedIndicator({ speed }: { speed?: number }) {
  const { colors, typography } = useAppTheme();
  return (
    <GlassSurface driving style={{
      width: 128, height: 128, borderRadius: 64, alignItems: "center", justifyContent: "center",
    }}>
      <Image source={require("../icons/track.png")} style={{ position: "absolute", width: 122, height: 122, tintColor: colors.border }} />
      {speed !== 0 && <Image source={require("../icons/gauge.png")} style={{ position: "absolute", width: 122, height: 122, tintColor: colors.familiar }} />}
      <Text style={{ color: colors.text, fontSize: typography.label }}>{messages.speed}</Text>
      <Text style={{ color: colors.text, fontSize: typography.display, fontVariant: ["tabular-nums"], fontWeight: '700' }}>
        {speed ?? '\u2014'}
      </Text>
      <Text style={{ color: colors.textMuted, fontSize: typography.label }}>{messages.unit}</Text>
    </GlassSurface>
  );
}

export function ListItem({ title, icon, onPress }: {
  title: string;
  icon: IconName;
  onPress?: () => void;
}) {
  const { colors, spacing, typography, touchTarget } = useAppTheme();
  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], minHeight: touchTarget }}>
      <Icon name={icon} />
      <Text style={{ flex: 1, color: colors.text, fontSize: typography.body }}>{title}</Text>
    </View>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress}>{content}</Pressable>
  ) : content;
}

export function MapContainer({ children }: PropsWithChildren) {
  const { colors, radius, spacing, typography } = useAppTheme();
  return (
    <View style={{
      backgroundColor: colors.map,
      borderRadius: radius.medium,
      overflow: 'hidden',
      minHeight: spacing[5] * 8,
      justifyContent: 'center',
    }}>
      {children ?? (
        <Text style={{ textAlign: 'center', color: colors.textMuted, fontSize: typography.body }}>
          {messages.map}
        </Text>
      )}
    </View>
  );
}
