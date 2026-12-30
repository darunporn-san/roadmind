import { type PropsWithChildren } from 'react';
import { Pressable, Image, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, MapLines, row, spread, SurfaceCard } from '../components/PreviewParts';
import { GlassSurface } from '../components/GlassSurface';
import { Icon } from '../components/Icon';
import { Page } from '../intelligence/Parts';
import { title, usePlan } from '../planning/state';
import { useAppTheme } from '../theme/useAppTheme';
import type { VisualLearningAsset } from './fixtures';

const assets = {
  building: require('./building.png'),
  garage: require('./garage.png'),
  gate: require('./gate.png'),
  lift: require('./lift.png'),
  city: require('./city.png'),
  sign: require('./sign.png'),
  bridge: require('./bridge.png'),
  station: require('./station.png'),
  crossing: require('./crossing.png'),
  ramp: require('./ramp.png'),
  lane: require('./lane.png'),
  left: require('./left.png'),
  return: require('./return.png'),
};

export function StudyPage({ children, heading, compact }: PropsWithChildren<{heading: string; compact?: boolean}>) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const header = <View style={row}>
    <Pressable style={{ width: 42, height: 48, justifyContent: 'center' }}
      accessibilityLabel="ย้อนกลับ" onPress={() => router.back()}>
      <AppText size="title">‹</AppText>
    </Pressable>
    <View style={{ flex: 1 }}>
      {!compact && <Text style={{ fontSize: 18, fontWeight: '900', color: colors.text }}>
        Road<Text style={{ color: colors.accentText }}>Mind</Text>
      </Text>}
      <AppText size={compact ? 'heading' : 'body'}>{heading}</AppText>
    </View>
    <View style={{ marginRight: 44 }}><AppText muted size="label">จำลอง</AppText></View>
  </View>;
  return <Page title={heading} active="routes" header={header}>
    {children}
  </Page>;
}

export function RouteStrip() {
  const router = useRouter();
  const { scoped, key, pair, labels, preparation: { route } } = usePlan();
  const { colors } = useAppTheme();
  return <SurfaceCard>
    <View style={row}>
      <View style={{ backgroundColor: colors.primary + '20', borderRadius: 16, padding: 8 }}>
        <Icon name="drive" color={colors.primary}/>
      </View>
      <View style={{ flex: 1 }}>
        <AppText size="card">{title(pair)}</AppText>
        <AppText size="label" muted>{labels.origin} → {labels.destination} · {route.name}</AppText>
      </View>
      <Pressable onPress={() => router.push({ pathname: '/route-comparison', params: { draft: scoped ? key : undefined } })}
        style={{ backgroundColor: colors.primary + '18', padding: 8, minHeight: 48, justifyContent: 'center', borderRadius: 18 }}>
        <AppText size="label" accent>แก้ไขเส้นทาง</AppText>
      </Pressable>
    </View>
  </SurfaceCard>;
}

export function Scene({ asset, height, children, direction }: PropsWithChildren<{
  asset: VisualLearningAsset; height: number; direction?: string;
}>) {
  const { dark, colors } = useAppTheme();
  const signs = asset === 'city' || asset === 'sign' || asset === 'lane' || asset === 'left' || asset === 'return';
  return <View style={{ height, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.map }}>
    <Image source={assets[asset]} resizeMode="stretch" style={{ width: '100%', height: '100%', opacity: dark ? 0.8 : 1 }}/>
    {signs && <View style={{ ...row, position: 'absolute', top: '16%', left: '14%', right: '12%', gap: 4 }}>
      {[asset === 'left' ? '← ' + direction : '← ทางแยก', asset === 'left' ? '↑ ถนนหลัก' : direction ?? '↑ ถนนหลัก'].map((label, i) => <View key={label} style={{
        flex: 1, height: height * 0.29, borderRadius: 5, justifyContent: 'center',
        borderColor: colors.drivingText, borderWidth: 1,
        backgroundColor: i && asset === 'sign' ? colors.primaryPressed : '#00765E',
      }}>
        {height >= 58 && <Text adjustsFontSizeToFit numberOfLines={1} style={{
          color: colors.drivingText, textAlign: 'center', fontWeight: 'bold', fontSize: height > 100 ? 15 : 11,
        }}>{label}</Text>}
      </View>)}
    </View>}
    {direction && <View style={{ position: 'absolute', right: 8, top: 6, padding: 4,
      borderRadius: 12, backgroundColor: colors.surface }}>
      <AppText size="label">ภาพจำลอง</AppText>
    </View>}
    {children}
  </View>;
}

export function Filters({ labels, current, select }: {labels: string[]; current: number; select: (index: number) => void}) {
  const { colors } = useAppTheme();
  return <View style={{ ...row, gap: 4 }}>
    {labels.map((label, i) => <Pressable key={label} onPress={() => select(i)}
      accessibilityRole="button" accessibilityState={{ selected: current === i }} style={{ flex: 1 }}>
      <GlassSurface variant="glassElevated" style={{
        minHeight: 48, padding: 3, justifyContent: 'center', borderRadius: 18,
        backgroundColor: current === i ? colors.primaryPressed : colors.surface,
      }}>
        <Text style={{ textAlign: 'center', fontWeight: '700', fontSize: 13,
          color: current === i ? colors.drivingText : colors.text }}>{label}</Text>
      </GlassSurface>
    </Pressable>)}
  </View>;
}

export function Badge({ number, color }: {number: number; color?: string}) {
  const { colors } = useAppTheme();
  return <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center',
    justifyContent: 'center', backgroundColor: color ?? colors.primaryPressed }}>
    <Text style={{ color: colors.drivingText, fontWeight: 'bold' }}>{number}</Text>
  </View>;
}

export function Progress({ lessons = false }: {lessons?: boolean}) {
  const { colors } = useAppTheme();
  const { preparation } = usePlan();
  const { progress, route } = preparation;
  const total = lessons ? preparation.lessons.length : progress.total;
  const done = lessons ? preparation.lessons.filter(item => progress.reviewed.includes(item.id)).length : progress.reviewed.length;
  const percent = Math.round(done * 100 / total);
  return <SurfaceCard>
    <View style={spread}>
      {lessons && <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
        {Array.from({ length: 40 }, (_, i) => <View key={i} style={{
          position: 'absolute', width: 5, height: 6, backgroundColor: i < percent * 0.4 ? colors.primary : colors.border,
          transform: [{ rotate: i * 9 + 'deg' }, { translateY: -25 }],
        }}/>)}
        <AppText size="card">{percent}%</AppText>
      </View>}
      <View style={{ flex: 1 }}>
        <AppText size="card">{lessons ? 'ความคืบหน้าการเรียนรู้' : 'ความก้าวหน้าในการเตรียมตัว'}</AppText>
        <AppText size="label" muted>ทบทวนแล้ว {done} จาก {total} {lessons ? 'บทเรียน' : 'รายการ'}</AppText>
      </View>
      {!lessons && <AppText accent>คุ้นเคย {route.percent}%</AppText>}
    </View>
    <View style={{ height: 7, borderRadius: 4, backgroundColor: colors.border }}>
      <View style={{ height: 7, width: percent + '%', borderRadius: 4, backgroundColor: colors.familiar }}/>
    </View>
  </SurfaceCard>;
}

export function StudyMap({ small = false, open }: {small?: boolean; open: (index: number) => void}) {
  const { colors, dark } = useAppTheme();
  const { preparation: { points } } = usePlan();
  const line = [[8, 27], [17, 48], [28, 51], [40, 38], [52, 33], [63, 40], [73, 62], [82, 68], [92, 71]] as const;
  const markers = points.length === 7 ? [1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 5, 6];
  return <View style={{ height: small ? 90 : 144, overflow: 'hidden', borderRadius: 18 }}>
    <Image source={dark ? require('../planning/roads-dark.png') : require('../planning/roads-light.png')}
      resizeMode="stretch" style={{ width: '100%', height: '100%' }}/>
    <MapLines paths={[{ color: colors.drivingText, points: line }]} weight={9}/>
    <MapLines paths={[{ color: colors.primary, points: line }]} weight={5}/>
    {line.map(([x, y], i) => {
      const index = markers.indexOf(i);
      const point = points[index];
      if (i && (!point || small)) return null;
      return <Pressable key={x} disabled={!point} onPress={() => open(index)}
        accessibilityLabel={point?.category} style={{
          position: 'absolute', left: x + '%', top: y + '%', marginLeft: -20, marginTop: -20,
          width: 40, height: 40, justifyContent: 'center', alignItems: 'center',
        }}>
        {point ? <Badge number={index + 1} color={point.group === 2 ? colors.warning : colors.primaryPressed}/> :
          <Icon name="home" color={colors.accentText}/>}
      </Pressable>;
    })}
    <View style={{ position: 'absolute', left: '92%', marginLeft: -12, top: '64%' }}>
      <Icon name="pin" color={colors.dangerText}/>
    </View>
  </View>;
}
