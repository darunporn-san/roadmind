import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { sampleTrips } from '../coreFixtures';
import { Icon } from '../components/Icon';
import { AppText, MetricGroup, SurfaceCard, row, spread } from '../components/PreviewParts';
import { GlassCard } from '../components/Surfaces';
import { useAppTheme } from '../theme/useAppTheme';
import { detailGeometry, roads } from './fixtures';
import { MapLabel, Meter, MockMap, Page, TripLink } from './Parts';

export function RoadDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const road = roads.find(item => item.segment.id === id);
  if (!road) return <Page title="รายละเอียดถนน" active="routes"><AppText>ไม่พบถนน</AppText></Page>;
  const { segment, familiarity, visits } = road;
  const distance = visits.reduce((sum, visit) => sum + visit.distanceKm, 0);
  const direction = segment.direction === 'outbound' ? 'ขาไป' : 'ขากลับ';
  return (
    <Page title="รายละเอียดถนน" active="routes">
      <MockMap height={230} paths={[{ color: familiarity.score >= 60 ? colors.familiar : colors.newRoad, points: detailGeometry(segment) }]}>
        <MapLabel>{segment.name}</MapLabel>
      </MockMap>
      <View style={row}>
        <Icon name="road" color={colors.familiar} />
        <AppText size="heading">{segment.name}</AppText>
      </View>
      <View style={spread}>
        <AppText>ระดับความคุ้นเคย</AppText>
        <AppText size="heading">{familiarity.score}%</AppText>
      </View>
      <Meter score={familiarity.score} />
      <GlassCard>
        <MetricGroup items={[
          ['drive', String(familiarity.visits), 'ครั้ง'],
          ['routes', distance + ' กม.', 'ระยะทางรวม'],
          ['clock', direction, 'ทิศทาง'],
        ]} />
      </GlassCard>
      <AppText size="heading">ช่วงถนนที่เรียนรู้</AppText>
      <SurfaceCard>
        <View style={spread}>
          <AppText>{segment.id}</AppText>
          <AppText>{direction}</AppText>
        </View>
        <View style={spread}>
          <AppText muted>ขับผ่านล่าสุด</AppText>
          <AppText>{familiarity.lastVisited}</AppText>
        </View>
        <View style={spread}>
          <AppText muted>ความมั่นใจจำลอง</AppText>
          <AppText>{segment.matchConfidence * 100}%</AppText>
        </View>
      </SurfaceCard>
      <AppText size="heading">การเดินทางที่เกี่ยวข้อง</AppText>
      <SurfaceCard>
        {visits.map(visit => <TripLink key={visit.tripId} trip={sampleTrips[visit.tripId]!} />)}
      </SurfaceCard>
    </Page>
  );
}
