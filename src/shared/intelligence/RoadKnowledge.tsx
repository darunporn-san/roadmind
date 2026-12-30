import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { GlassInput } from '../components/Controls';
import { Filters } from '../components/DesignPreview';
import { Icon } from '../components/Icon';
import { AppText, SurfaceCard, row, spread } from '../components/PreviewParts';
import { GlassCard } from '../components/Surfaces';
import { useAppTheme } from '../theme/useAppTheme';
import { familiarCount, roads } from './fixtures';
import { MapLabel, Meter, MockMap, Page } from './Parts';

export function RoadKnowledge() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(0);
  const visible = roads.filter(({ segment, familiarity }) =>
    segment.name.includes(query.trim()) && (filter === 0 || (filter === 1) === (familiarity.score >= 60)));
  const list = expanded ? visible : visible.slice(0, 3);
  return (
    <Page title="ถนนที่รู้จัก" subtitle="แผนที่และระดับความคุ้นเคย" active="routes">
      <MockMap height={260} controls paths={visible.map(({ segment, familiarity }) => ({
        points: segment.geometry, color: familiarity.score >= 60 ? colors.familiar : colors.newRoad,
      }))}>
        <MapLabel>ลำลูกกา · หัวหมาก</MapLabel>
        <View style={{ position: 'absolute', bottom: 8, left: 8, right: 8 }}>
          <SurfaceCard>
            <View style={spread}>
              {([['คุ้นเคย', colors.familiar], ['เริ่มเรียนรู้', colors.newRoad], ['ยังไม่เคยผ่าน', colors.unknownRoad]] as const)
                .map(([label, color]) => <View key={label} style={row}>
                  <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: color }} />
                  <AppText size="label">{label}</AppText>
                </View>)}
            </View>
          </SurfaceCard>
        </View>
      </MockMap>
      <GlassCard>
        <View style={spread}>
          {[['ถนนทั้งหมด', roads.length], ['คุ้นเคย', familiarCount], ['เส้นทางใหม่', roads.length - familiarCount]].map(([label, count]) =>
            <View key={label} style={{ flex: 1, alignItems: 'center' }}>
              <AppText size="label">{label}</AppText>
              <AppText size="heading">{count} เส้น</AppText>
            </View>)}
        </View>
      </GlassCard>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }}
        onPress={() => router.push({ pathname: '/preparation', params: { screen: 'progress' } })}>
        <AppText accent>ความก้าวหน้าของเส้นทางที่เลือก ›</AppText>
      </Pressable>
      <View style={spread}>
        <AppText size="heading">{expanded ? 'ถนนทั้งหมด' : 'ถนนยอดนิยม'}</AppText>
        <Pressable accessibilityRole="button" onPress={() => {
          setExpanded(!expanded);
          setQuery('');
          setFilter(0);
        }} style={{ minHeight: 48, justifyContent: 'center' }}>
          <AppText accent>{expanded ? 'ย่อรายการ' : 'ดูทั้งหมด ›'}</AppText>
        </Pressable>
      </View>
      {expanded && <>
        <GlassInput label="ค้นหาถนน" placeholder="ค้นหาถนน" value={query} onChangeText={setQuery} icon="search" />
        <Filters labels={['ทั้งหมด', 'คุ้นเคย', 'เริ่มเรียนรู้']} active={filter} onChange={setFilter} />
      </>}
      {list.map(({ segment, familiarity }) =>
        <Pressable key={segment.id} accessibilityRole="button"
          onPress={() => router.push({ pathname: '/road-detail', params: { id: segment.id } })}>
          <SurfaceCard>
            <View style={row}>
              <Icon name="road" color={familiarity.score >= 60 ? colors.familiar : colors.newRoad} />
              <View style={{ flex: 1 }}>
                <AppText size="card">{segment.name}</AppText>
                <AppText size="label" muted>ขับผ่าน {familiarity.visits} ครั้ง</AppText>
              </View>
              <View style={{ width: '36%' }}>
                <AppText>{familiarity.score}%</AppText>
                <Meter score={familiarity.score} />
              </View>
            </View>
          </SurfaceCard>
        </Pressable>)}
      {list.length === 0 && <AppText muted>ไม่พบถนน</AppText>}
      {!expanded && <>
        <AppText size="heading">ถนนที่เรียนรู้ล่าสุด</AppText>
        {roads.slice(26, 29).map(({ segment, familiarity }) =>
          <Pressable key={segment.id} onPress={() => router.push({ pathname: '/road-detail', params: { id: segment.id } })}>
            <SurfaceCard>
              <View style={spread}>
                <AppText>{segment.name}</AppText>
                <AppText muted>{familiarity.lastVisited} ›</AppText>
              </View>
            </SurfaceCard>
          </Pressable>)}
      </>}
    </Page>
  );
}
