import { BlurTargetView } from 'expo-blur';
import { useContext, useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { messages } from '@/shared/strings';
import { useAppTheme } from '@/shared/theme/useAppTheme';
import { FloatingActionButton } from './Controls';
import { GlassMode, GlassSurface } from './GlassSurface';
import { Icon, type IconName } from './Icon';

export const row = { flexDirection: 'row', alignItems: 'center', gap: 8 } as const;
export const spread = { ...row, justifyContent: 'space-between' } as const;

export function AppText({ children, size = 'body', muted, accent }: PropsWithChildren<{
  size?: 'title' | 'heading' | 'card' | 'body' | 'label' | 'display';
  muted?: boolean;
  accent?: boolean;
}>) {
  const { typography, colors } = useAppTheme();
  return (
    <Text style={{
      fontSize: typography[size], color: accent ? colors.accentText : muted ? colors.textMuted : colors.text,
      fontWeight: size === 'body' || size === 'label' ? '500' : '700',
      fontVariant: ['tabular-nums'],
    }}>{children}</Text>
  );
}

export function PreviewPage({ children, title, icon, subtitle, hideHeader }: PropsWithChildren<{
  title?: string; icon?: IconName; subtitle?: string; hideHeader?: boolean;
}>) {
  const { spacing } = useAppTheme();
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing[2], paddingBottom: spacing[2] }}>
      {!hideHeader && <View style={spread}>
        <View style={{ flexShrink: 1 }}>
          <AppText size="title">{title ?? <>Road<AppText size="title" accent>Mind</AppText></>}</AppText>
          {subtitle && <AppText muted>{subtitle}</AppText>}
        </View>
        {icon && <Icon name={icon} />}
      </View>}
      {children}
    </ScrollView>
  );
}

export function SurfaceCard({ children }: PropsWithChildren) {
  const { glass, colors, spacing } = useAppTheme();
  return (
    <View style={{
      padding: spacing[2], borderRadius: glass.cardRadius, backgroundColor: colors.surface,
      borderColor: colors.border, borderWidth: 1, elevation: 2, gap: spacing[1],
    }}>{children}</View>
  );
}

export const drivingSheetOverlap = 165;

export function SimulatedMap({ drive = false, comparison = false, labels }: {
  drive?: boolean; comparison?: boolean;
  labels?: { origin: string; destination: string; familiar: number; economy: number };
}) {
  const { colors, dark, radius } = useAppTheme();
  const [muted, setMuted] = useState(false);
  const { toggle } = useContext(GlassMode);
  const ref = useRef<ComponentRef<typeof View>>(null);
  return (
    <View style={{ height: drive ? 584 : comparison ? 188 : 182, borderRadius: radius.medium, overflow: 'hidden', marginHorizontal: drive ? -16 : 0 }}>
      <BlurTargetView ref={ref} style={StyleSheet.absoluteFill}>
        <Image source={dark ? require('../icons/map-dark.png') : require('../icons/map-light.png')}
          style={{ width: "100%", height: "100%" }} resizeMode="stretch" />
      </BlurTargetView>
      {comparison && <AlternativeRoutes familiar={labels?.familiar} economy={labels?.economy} />}
      <View style={{ ...spread, padding: 10, marginTop: drive ? 98 : 0 }}>
        <GlassSurface variant="glassOverlay" blurTarget={ref} style={{ ...row, padding: 6, paddingRight: 12 }}>
          <Icon name="pin" color={colors.accentText} />
          <AppText size="label">{labels?.origin ?? 'ลำลูกกา'}</AppText>
        </GlassSurface>
        <View style={{ borderRadius: 16, backgroundColor: colors.surface, padding: 6 }}>
          <AppText size="label" muted>แผนที่จำลอง</AppText>
        </View>
      </View>
      <View style={{
        position: 'absolute', top: drive ? '49%' : '50%', left: drive ? '43%' : '42%', borderWidth: 3, borderColor: colors.surface,
        backgroundColor: colors.primary, borderRadius: 22, padding: 4,
      }}>
        <Icon name="arrow" color={colors.surface} />
      </View>
      {!drive && <View style={{ position: 'absolute', right: '12%', top: '25%' }}>
        <Icon name="pin" color={colors.alert} />
      </View>}
      <View style={{ position: 'absolute', right: 10, bottom: drive ? drivingSheetOverlap + 24 : 10, alignItems: 'flex-end', gap: 8 }}>
        {drive && (
          <Pressable accessibilityRole="switch" accessibilityLabel="เสียงนำทาง" accessibilityState={{ checked: !muted }}
            onPress={() => setMuted(value => !value)}>
            <GlassSurface style={{ padding: 12, opacity: muted ? 0.55 : 1 }}>
              <Icon name="sound" color={muted ? colors.textMuted : colors.accentText} />
            </GlassSurface>
          </Pressable>
        )}
        <FloatingActionButton label={messages.toggle} icon="layers" onPress={toggle} />
      </View>
      <GlassSurface variant="glassOverlay" style={{ position: 'absolute', left: 12, bottom: drive ? drivingSheetOverlap + 16 : 12, padding: 8 }}>
        <AppText size="label">{labels?.destination ?? 'หัวหมาก'}</AppText>
      </GlassSurface>
    </View>
  );
}

function AlternativeRoutes({ familiar = 58, economy = 75 }: { familiar?: number; economy?: number }) {
  const { colors } = useAppTheme();
  const paths: { color: string; points: [number, number][] }[] = [
    { color: colors.familiar, points: [[46, 58], [48, 38], [60, 28], [74, 29], [85, 39]] },
    { color: colors.newRoad, points: [[46, 58], [56, 69], [69, 67], [75, 49], [85, 39]] },
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <MapLines paths={paths} />
      <View style={{ position: 'absolute', bottom: 12, left: '32%', backgroundColor: colors.surface, padding: 5, borderRadius: 12 }}>
        <AppText size="label">ประหยัด {economy} นาที</AppText>
      </View>
      <View style={{ position: 'absolute', top: 8, left: '37%', backgroundColor: colors.surface, padding: 5, borderRadius: 12 }}>
        <AppText size="label">คุ้นเคย {familiar} นาที</AppText>
      </View>
    </View>
  );
}

export function MetricGroup({ items }: { items: readonly (readonly [IconName, string, string])[] }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ ...row, alignItems: 'stretch' }}>
      {items.map(([icon, value, unit]) => (
        <View key={unit} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 8 }}>
          <Icon name={icon} color={colors.accentText} />
          <AppText size="card">{value}</AppText>
          <AppText size="label" muted>{unit}</AppText>
        </View>
      ))}
    </View>
  );
}

export function RouteCard({ name, detail, percent, icon, selected, duration }: {
  name: string; detail: string; percent: number; icon: IconName; selected?: boolean; duration?: number;
}) {
  const { colors } = useAppTheme();
  return (
    <GlassSurface variant="glassElevated" style={{
      ...row, padding: 8, minHeight: duration ? 74 : 62, borderColor: selected ? colors.primary : colors.border,
      ...(selected ? { backgroundColor: colors.surfaceSecondary } : {}),
    }}>
      <Icon name={icon} color={duration && icon === "road" ? colors.familiar : duration ? colors.warning : colors.accentText} />
      <View style={{ flex: 1 }}>
        <AppText size="card">{name}</AppText>
        {duration && <AppText size="heading">{duration} นาที</AppText>}
        <AppText muted size="label">{detail}</AppText>
      </View>
      <View style={{ backgroundColor: colors.familiar + '29', borderRadius: 16, padding: 6 }}>
        <Text style={{ color: colors.successText, fontSize: 13, fontWeight: '600' }}>คุ้นเคย {percent}%</Text>
      </View>
    </GlassSurface>
  );
}

export function MapLines({ paths, weight = 5 }: {
  paths: readonly { color: string; points: readonly (readonly [number, number])[] }[];
  weight?: number;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}>
      {paths.map(({ color, points }) => points.slice(1).map(([x, y], index) => {
        const previous = points[index]!;
        const dx = (x - previous[0]) * size.width / 100;
        const dy = (y - previous[1]) * size.height / 100;
        const length = Math.hypot(dx, dy);
        return (
          <View key={color + ':' + previous.join(',') + ':' + index} style={{
            position: 'absolute', height: weight, width: length + 4, borderRadius: weight / 2, backgroundColor: color,
            left: previous[0] * size.width / 100 + (dx - length) / 2 - 2,
            top: previous[1] * size.height / 100 + dy / 2 - weight / 2,
            transform: [{ rotate: Math.atan2(dy, dx) + 'rad' }],
          }} />
        );
      }))}
    </View>
  );
}
