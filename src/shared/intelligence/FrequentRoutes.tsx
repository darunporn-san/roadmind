import { useSettings } from '../settings/state';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Filters } from '../components/DesignPreview';
import { Icon } from '../components/Icon';
import { AppText, row, spread } from '../components/PreviewParts';
import { GlassCard } from '../components/Surfaces';
import { sampleTrips } from '../coreFixtures';

import { useAppTheme } from '../theme/useAppTheme';
import { money, routeExpense, routes, routeTrips } from './fixtures';
import { Meter, MockMap, Page, TripLink } from './Parts';

export function FrequentRoutes() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [filter, setFilter] = useState(0);
  const [selected, setSelected] = useState<string>();
  const { vehicle } = useSettings().settings;
  const filtered = routes.filter(route => filter === 0 ||
    route.destination.id === ['all', 'work', 'home', 'mall'][filter]);
  return (
    <Page title="เส้นทางประจำ" subtitle="สถิติและความคุ้นเคย" active="routes">
      <Filters labels={['ทั้งหมด', 'ไปทำงาน', 'กลับบ้าน', 'อื่นๆ']} active={filter}
        onChange={value => { setFilter(value); setSelected(undefined); }} />
      {filtered.map(route => {
        const { id, origin, destination, geometry, score } = route;
        const trips = routeTrips.filter(link => link.routeId === id);
        const open = selected === id;
        return (
          <GlassCard key={id}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
              onPress={() => setSelected(open ? undefined : id)} style={{ gap: 8 }}>
              <View style={row}>
                <Icon name={destination.id === 'work' ? 'home' : destination.id === 'home' ? 'bag' : 'routes'}
                  color={colors.accentText} />
                <View style={{ flex: 1 }}>
                  <AppText size="card">{origin.name} → {destination.name}</AppText>
                  <AppText size="label" muted>{origin.area} → {destination.area} · {route.variant}</AppText>
                </View>
                <AppText accent>{open ? '⌃' : '⌄'}</AppText>
              </View>
              <MockMap height={76} paths={[{ color: colors.primary, points: geometry }]}>
                <View style={{ position: 'absolute', left: geometry[0]![0] + '%', top: geometry[0]![1] + '%',
                  width: 10, height: 10, marginLeft: -5, marginTop: -5, borderRadius: 5, backgroundColor: colors.primary }} />
                <View style={{ position: 'absolute', left: geometry.at(-1)![0] + '%', top: geometry.at(-1)![1] + '%',
                  marginLeft: -12, marginTop: -18 }}>
                  <Icon name="pin" color={colors.alert} />
                </View>
              </MockMap>
              <View style={spread}>
                <AppText size="label">{trips.length} เที่ยว</AppText>
                <AppText size="label">เฉลี่ย {route.averageMinutes} นาที</AppText>
                <AppText size="label">{route.averageKm} กม.</AppText>
              </View>
              <View style={spread}>
                <AppText size="label">คุ้นเคย {score}%</AppText>
                <AppText size="label" muted>ประมาณ {money(routeExpense(route, vehicle))}</AppText>
              </View>
              <Meter score={score} />
            </Pressable>
            {open && <>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/route-preview', params: { routeId: id } })}>
                <AppText accent>ดูเส้นทางล่วงหน้า ›</AppText>
              </Pressable>
              <AppText size="card">ประวัติการเดินทาง</AppText>
              {trips.map(link => <TripLink key={link.tripId} trip={sampleTrips[link.tripId]!} />)}
            </>}
          </GlassCard>
        );
      })}
    </Page>
  );
}
