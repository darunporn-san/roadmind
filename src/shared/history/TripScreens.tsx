import { useSettings } from '../settings/state';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { GlassButton } from '../components/Controls';
import { AppText, MetricGroup, SurfaceCard, row, spread } from '../components/PreviewParts';
import { MapLabel, Meter, MockMap, Page } from '../intelligence/Parts';
import { dateLabel, money, type MapPoint } from '../intelligence/fixtures';
import { useAppTheme } from '../theme/useAppTheme';
import { tripSelection } from '../preparation/learning';
import { recordFor } from './records';
import { useTrip } from '../intelligence/TripState';

export function useRecord() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return recordFor(Number(id), useSettings().settings.vehicle);
}

export function RouteMap({ points, height, marker, heading, children }: {
  points: MapPoint[]; height: number; marker?: MapPoint; heading?: number; children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return <MockMap height={height} paths={[{ color: colors.activeRoute, points }]} marker={marker} heading={heading}>
    {[points[0]!, points[points.length - 1]!].map(([x, y], index) =>
      <View key={index} style={{ opacity: marker && marker[0] === x && marker[1] === y ? 0 : 1, position: 'absolute', left: x + '%', top: y + '%', marginLeft: -9, marginTop: -9,
        width: 18, height: 18, borderRadius: 10, borderWidth: 3, borderColor: colors.surface,
        backgroundColor: index ? colors.danger : colors.familiar }} />)}
    <MapLabel>เส้นทางจำลอง</MapLabel>
    {children}
  </MockMap>;
}

export function TripMetrics({ data }: { data: ReturnType<typeof recordFor> }) {
  return <MetricGroup items={[['routes', String(data.trip.distance), 'กม.'], ['clock', String(data.trip.minutes), 'นาที'],
    ['drive', String(data.average), 'กม./ชม. เฉลี่ย']]} />;
}

export function TripSummary() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const trip = useTrip();
  if (id === 'gps') return <Page title="สรุปการเดินทาง" active="history">
    <SurfaceCard>
      <AppText size="heading">{trip.view.finished ? 'เดินทางเสร็จสิ้น' : 'ไม่มีข้อมูลการเดินทาง'}</AppText>
      {trip.view.finished && <MetricGroup items={[
        ['routes', trip.distanceLive, 'ระยะทาง'], ['clock', trip.durationLive, 'ระยะเวลา'],
      ]} />}
    </SurfaceCard>
  </Page>;
  return <PreviewSummary />;
}

function PreviewSummary() {
  const data = useRecord();
  const { trip, expense, route, learned } = data;
  const router = useRouter();
  const selection = tripSelection(route.id);
  return <Page title="สรุปการเดินทาง" active="history">
    <View style={{ alignItems: 'center', gap: 4 }}>
      <AppText size="heading">✓ เดินทางเสร็จสิ้น</AppText>
      <AppText size="card">{trip.name}</AppText>
      <AppText muted>{dateLabel(trip.day)} · {trip.time}</AppText>
    </View>
    <RouteMap points={route.geometry} height={218} />
    <SurfaceCard>
      <TripMetrics data={data} />
      <MetricGroup items={[[ 'fuel', money(expense.fuel), 'ค่าน้ำมัน'], ['wallet', money(expense.toll), 'ค่าทางด่วน'],
        ['road', route.score + '%', 'ความคุ้นเคย']]} />
      <Meter score={route.score} />
      <AppText muted>เรียนรู้ {learned.length} ช่วงถนน · ประมาณ {money(expense.total)}</AppText>
    </SurfaceCard>
    {selection && <Pressable style={{ minHeight: 48, justifyContent: 'center' }} onPress={() => {
      router.push({ pathname: '/preparation', params: { screen: 'progress', routeId: route.id } });
    }}>
      <AppText accent>ความก้าวหน้าในการเรียนรู้เส้นทาง ›</AppText>
    </Pressable>}
    <GlassButton label="ดูรายละเอียดการเดินทาง" onPress={() => router.push({ pathname: '/trip-detail', params: { id: trip.id } })} />
  </Page>;
}

export function TripDetail() {
  const data = useRecord();
  const { trip, route, learned, expense, average, peak, record } = data;
  const router = useRouter();
  const [start, finish] = trip.time.split(' – ');
  return <Page title="รายละเอียดการเดินทาง" active="history">
    <RouteMap points={route.geometry} height={215} />
    <SurfaceCard>
      <AppText size="heading">{trip.name}</AppText>
      <AppText muted>{dateLabel(trip.day)} · {trip.time}</AppText>
      {[
        ['ระยะทาง', trip.distance + ' กม.'], ['ระยะเวลา', trip.minutes + ' นาที'],
        ['ความเร็วเฉลี่ย', average + ' กม./ชม.'], ['ความเร็วสูงสุด', peak + ' กม./ชม.'],
        ['ค่าน้ำมันประมาณ', money(expense.fuel)], ['ค่าทางด่วน', money(expense.toll)], ['รวมประมาณ', money(expense.total)],
      ].map(([label, value]) => <View key={label} style={spread}><AppText muted>{label}</AppText><AppText>{value}</AppText></View>)}
      <AppText size="card">ความคุ้นเคยเส้นทาง {route.score}%</AppText>
      <Meter score={route.score} />
    </SurfaceCard>
    <View style={row}>
      <View style={{ flex: 1 }}><GlassButton label="ดูเส้นทางย้อนหลัง" onPress={() => router.push({ pathname: '/trip-replay', params: { id: trip.id } })} /></View>
      <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/trip-summary', params: { id: trip.id } })}>
        <AppText accent>สรุปการเดินทาง</AppText>
      </Pressable>
    </View>
    <SurfaceCard>
      <AppText size="card">ไทม์ไลน์การเดินทาง</AppText>
      <AppText>{start} · {route.origin.name}</AppText>
      {record.segments.map((segment, i) => <View key={segment.id} style={spread}>
        <AppText muted>+{Math.round(record.samples[i]!.elapsedSeconds / 60)} นาที</AppText>
        <AppText>{learned[i]?.segment.name ?? 'ช่วงถนน ' + (i + 1)}</AppText>
      </View>)}
      <AppText>{finish} · {route.destination.name}</AppText>
    </SurfaceCard>
  </Page>;
}
