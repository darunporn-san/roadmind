import { useRouter } from 'expo-router';
import { useContext, type PropsWithChildren } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { useTabStyle } from '../components/TabStyle';
import { GlassMode, GlassSurface } from '../components/GlassSurface';
import { AppText, MapLines, row, spread } from '../components/PreviewParts';
import { FloatingActionButton } from '../components/Controls';
import { Icon } from '../components/Icon';
import { messages, tabs } from '../strings';
import { useAppTheme } from '../theme/useAppTheme';
import { type MapPoint, type Trip } from './fixtures';

const destinations = { index: '/', drive: '/drive', routes: '/routes', history: '/history', profile: '/profile' } as const;
export function Page({ children, title, active, subtitle, header, backdrop }: PropsWithChildren<{
  title: string; active: keyof typeof tabs; subtitle?: string; header?: React.ReactNode; backdrop?: React.ReactNode;
}>) {
  const router = useRouter();
  const style = useTabStyle();
  const { colors } = useAppTheme();
  return (
    <Screen tabbed style={{ padding: 0 }}>
      {backdrop}
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: header ? 6 : 10 }}>
        {header ?? <View style={row}>
          <Pressable accessibilityRole="button" accessibilityLabel="ย้อนกลับ" onPress={() => router.back()}
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <AppText size="title">‹</AppText>
          </Pressable>
          <View style={{ flex: 1 }}>
            <AppText size="title">{title}</AppText>
            <AppText size="label" muted>{subtitle ? subtitle + ' · ' : ''}ข้อมูลจำลอง</AppText>
          </View>
        </View>}
        {children}
      </ScrollView>
      <View style={[style.tabBarStyle, { flexDirection: 'row' }]}>
        {Object.entries(tabs).map(([key, tab]) => {
          const color = key === active ? colors.accentText : colors.textMuted;
          return (
            <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: key === active }}
              onPress={() => router.dismissTo(destinations[key as keyof typeof tabs])}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48 }}>
              <Icon name={tab.icon} color={color} />
              <Text style={[style.tabBarLabelStyle, { color }]}>{tab.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

export function Meter({ score }: { score: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ backgroundColor: colors.surfaceSecondary, height: 9, borderRadius: 9 }}>
      <View style={{ width: score + '%', height: 9, borderRadius: 9,
        backgroundColor: score >= 60 ? colors.familiar : colors.newRoad }} />
    </View>
  );
}

export function MockMap({ height, paths, children, controls, marker, heading }: PropsWithChildren<{
  height: number; paths: { color: string; points: MapPoint[] }[]; controls?: boolean; marker?: MapPoint; heading?: number;
}>) {
  const { colors, dark, radius } = useAppTheme();
  const { toggle } = useContext(GlassMode);
  return (
    <View style={{ height, backgroundColor: colors.map, borderRadius: radius.medium, overflow: 'hidden' }}>
      <Image source={dark ? require('../icons/map-dark.png') : require('../icons/map-light.png')}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: 0.2 }]} resizeMode="stretch" />
      <MapLines paths={paths} weight={paths.length > 1 ? 3 : 5} />
      {marker && <View style={{ position: 'absolute', left: marker[0] + '%', top: marker[1] + '%',
        marginLeft: -18, marginTop: -18, backgroundColor: colors.primary, borderColor: colors.surface,
        borderWidth: 3, borderRadius: 20, padding: 4, transform: [{ rotate: (heading ?? 0) + 'deg' }] }}>
        <Icon name="arrow" color={colors.onPrimary} />
      </View>}
      {controls && <View style={{ position: 'absolute', right: 8, top: 12 }}>
        <FloatingActionButton icon="layers" label={messages.toggle} onPress={toggle} />
      </View>}
      {children}
    </View>
  );
}

export function TripLink({ trip }: { trip: Trip }) {
  const router = useRouter();
  return (
    <Pressable accessibilityRole="button" style={{ ...spread, minHeight: 48 }}
      onPress={() => router.push({ pathname: '/trip-detail', params: { id: trip.id } })}>
      <View style={{ flex: 1 }}>
        <AppText>{trip.name}</AppText>
        <AppText muted size="label">{trip.day} ธ.ค. · {trip.time}</AppText>
      </View>
      <AppText>{trip.distance} กม. ›</AppText>
    </Pressable>
  );
}

export function MapLabel({ children }: PropsWithChildren) {
  return (
    <GlassSurface variant="glassOverlay" style={{ alignSelf: 'center', marginTop: 12, padding: 6 }}>
      <AppText size="label">{children}</AppText>
    </GlassSurface>
  );
}
