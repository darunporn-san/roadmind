import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { GlassButton } from '@/shared/components/Controls';
import { Icon, type IconName } from '@/shared/components/Icon';
import { AppText, row, spread, SurfaceCard } from '@/shared/components/PreviewParts';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { tripSelection } from '@/shared/preparation/learning';
import { editSelection, PreparationScope, title, usePlan } from '@/shared/planning/state';
import { useAppTheme } from '@/shared/theme/useAppTheme';
import { Badge, Filters, Progress, RouteStrip, Scene, StudyMap, StudyPage } from '@/shared/preparation/Parts';
import type { CriticalPoint, VisualLearningAsset } from '@/shared/preparation/fixtures';

import { Destination, Parking, Entrance } from '@/shared/preparation/Arrival';
import { DeparturePlanner, TripCostCalculator, RouteLearning } from '@/shared/preparation/Planning';
import { useSettings } from '@/shared/settings/state';
import { Rehearsal } from '@/shared/preparation/Rehearsal';

type Screen = 'difficulty' | 'learning' | 'lesson' | 'points' | 'point' | 'junction' |
  'destination' | 'parking' | 'entrance' | 'rehearsal' | 'departure' | 'cost' | 'progress';

function useOpen() {
  const router = useRouter();
  const { routeId, draft } = useLocalSearchParams<{routeId?: string; draft?: string}>();
  return (screen: Screen, index = 0) => router.push({ pathname: '/preparation', params: { screen, index, routeId, draft } });
}

const tiles: { title: string; detail: string; icon: IconName; asset?: VisualLearningAsset; screen?: Screen }[] = [
  { title: 'เรียนรู้จากภาพ', detail: 'ป้ายและจุดสังเกต', icon: 'layers', asset: 'sign', screen: 'learning' },
  { title: 'ช่องทางและทางแยก', detail: 'ดูแผนผังจำลอง', icon: 'road', asset: 'lane', screen: 'junction' },
  { title: 'จุดสำคัญ', detail: 'ทางรวมและจุดตัด', icon: 'error', asset: 'city', screen: 'points' },
  { title: 'เตรียมตัวก่อนถึง', detail: 'ภาพปลายทาง', icon: 'pin', asset: 'station', screen: 'destination' },
  { title: 'ที่จอดรถ', detail: 'คู่มือที่จอดรถ', icon: 'drive', asset: 'bridge', screen: 'parking' },
  { title: 'ซ้อมเส้นทาง', detail: 'จำลองการเดินทาง', icon: 'arrow', asset: 'ramp', screen: 'rehearsal' },
  { title: 'วางแผนเวลาออก', detail: 'เวลาเดินทาง', icon: 'clock', screen: 'departure' },
  { title: 'คำนวณค่าใช้จ่าย', detail: 'ค่าน้ำมันและทางด่วน', icon: 'fuel', screen: 'cost' },
];

function Hub() {
  const open = useOpen();
  const router = useRouter();
  const { preparation: { route, difficulty } } = usePlan();
  const { colors } = useAppTheme();
  return <StudyPage heading="เตรียมตัวก่อนออกเดินทาง">
    <RouteStrip/>
    <View style={{ ...row, alignItems: 'stretch' }}>
      <Pressable style={{ flex: 1.12 }} onPress={() => open('lesson')}>
        <Scene asset="city" height={154}>
          <View style={{ position: 'absolute', bottom: 8, left: 8, padding: 6, borderRadius: 12, backgroundColor: '#243749DD' }}>
            <Text style={{ color: colors.drivingText, fontSize: 13 }}>▶ ภาพตัวอย่าง</Text>
          </View>
        </Scene>
      </Pressable>
      <Pressable style={{ flex: 1 }} onPress={() => open('difficulty')}>
        <GlassSurface variant="glassElevated" style={{ paddingHorizontal: 10, paddingVertical: 6, minHeight: 154 }}>
          <View style={spread}>
            <AppText size="label">ภาพรวม</AppText>
            <AppText accent>{difficulty.score}/10 ›</AppText>
          </View>
          <AppText size="heading" accent>{route.time} นาที</AppText>
          <AppText size="label">{route.distance} กม. · ฿{route.toll}</AppText>
          {difficulty.factors.slice(0, 3).map(factor => <View key={factor.label} style={spread}>
            <AppText size="label" muted>{factor.label}</AppText>
            <AppText size="label">{factor.value}</AppText>
          </View>)}
        </GlassSurface>
      </Pressable>
    </View>
    <Filters labels={['เตรียมตัว', 'รายละเอียด', 'จุดสำคัญ', 'การเรียนรู้']} current={0}
      select={index => {
        if (index === 1) router.back();
        if (index === 2) open('points');
        if (index === 3) open('learning');
      }}/>
    <View style={{ ...row, flexWrap: 'wrap', gap: 6 }}>
      {tiles.map(tile => <Pressable key={tile.title} style={{ width: '48.7%', flexGrow: 1 }}
        onPress={() => tile.screen ? open(tile.screen) : Alert.alert(tile.title, 'จะเปิดในระยะถัดไป')}>
        <GlassSurface variant="glassElevated" style={{ paddingHorizontal: 8, paddingVertical: 5, minHeight: 66 }}>
          <View style={{ ...row, gap: 4 }}>
            <Icon name={tile.icon} color={tile.icon === 'error' ? colors.warning : colors.primary}/>
            <View style={{ flex: 1 }}><AppText size="body">{tile.title}</AppText></View>
          </View>
          <View style={{ ...spread, gap: 3, minHeight: 28 }}>
            <View style={{ flex: 1 }}><AppText size="label" muted>{tile.detail}</AppText></View>
            {tile.asset && <View style={{ width: 46 }}><Scene height={28} asset={tile.asset}/></View>}
            <AppText muted>›</AppText>
          </View>
        </GlassSurface>
      </Pressable>)}
    </View>
    <Pressable onPress={() => open('progress')}><Progress/></Pressable>
    <GlassButton label="ดูความยากของเส้นทาง" icon="arrow" onPress={() => open('difficulty')}/>
  </StudyPage>;
}

function PointRow({ point, small }: { point: CriticalPoint; small?: boolean }) {
  const open = useOpen();
  const { colors } = useAppTheme();
  const { preparation: { points, progress } } = usePlan();
  const index = points.indexOf(point);
  const reviewed = progress.reviewed.includes(point.id);
  return <Pressable onPress={() => open('point', index)} style={{ ...row, minHeight: small ? 48 : 60 }}>
    <View style={{ width: small ? 64 : 90 }}><Scene asset={point.asset} height={small ? 44 : 68}/></View>
    {small ? <>
      <Badge number={index + 1} color={point.group === 2 ? colors.warning : colors.primaryPressed}/>
      <View style={{ flex: 1 }}>
        <AppText size="body">{point.category}</AppText>
        <AppText size="label" muted>{reviewed ? 'ทบทวนแล้ว' : 'รอทบทวน'}</AppText>
      </View>
      <AppText size="label" muted>{point.distance} กม.</AppText>
    </> : <View style={{ flex: 1, gap: 3 }}>
      <View style={spread}>
        <Badge number={index + 1} color={[colors.primary, colors.danger, colors.warning, colors.primaryPressed][point.group]}/>
        <AppText size="label" muted>{point.distance} กม.</AppText>
      </View>
      <AppText size="card">{point.category}</AppText>
      <AppText size="label" accent={reviewed} muted={!reviewed}>
        {reviewed ? '✓ ทบทวนแล้ว' : 'รอทบทวน'} · {point.junction.lane.direction}
      </AppText>
    </View>}
    <AppText muted>›</AppText>
  </Pressable>;
}

function Difficulty() {
  const { colors } = useAppTheme();
  const open = useOpen();
  const { preparation: { route, difficulty, points } } = usePlan();
  return <StudyPage heading="ประเมินก่อนออกเดินทาง">
    <AppText size="heading">ความยากของเส้นทางและจุดสำคัญ</AppText>
    <RouteStrip/>
    <StudyMap open={index => open('point', index)}/>
    <SurfaceCard>
      <View style={spread}>
        <View>
          <AppText size="card">ระดับความยากจำลอง</AppText>
          <AppText size="title" accent>{difficulty.score}/10</AppText>
        </View>
        <View style={{ backgroundColor: colors.familiar + '26', borderRadius: 14, padding: 10 }}>
          <AppText>{difficulty.label} · คุ้นเคย {route.percent}%</AppText>
        </View>
      </View>
      <View style={{ ...row, gap: 3 }}>
        {Array.from({ length: 10 }, (_, i) => <View key={i}
          style={{ flex: 1, height: 9, borderRadius: 6, backgroundColor: i < difficulty.score ? colors.primary : colors.border }}/>)}
      </View>
      <View style={{ ...row, gap: 4 }}>
        {difficulty.factors.slice(0, 4).map((item, index) => <View key={item.label} style={{
          flex: 1, borderRadius: 12, paddingVertical: 8, alignItems: 'center',
          backgroundColor: [colors.primary, colors.familiar, colors.unknownRoad, colors.warning][index] + '24',
        }}>
          <AppText size="label">{item.label}</AppText>
          <AppText>{item.value}</AppText>
        </View>)}
      </View>
      <AppText size="label" muted>เปลี่ยนเลน {difficulty.factors[4]!.value} · คะแนนจำลอง ไม่ใช่ผลประเมินความปลอดภัย</AppText>
    </SurfaceCard>
    <View style={spread}>
      <AppText size="card">จุดสำคัญ ({points.length} จุด)</AppText>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }} onPress={() => open('points')}>
        <AppText accent>ดูทั้งหมด ›</AppText>
      </Pressable>
    </View>
    <SurfaceCard>{points.slice(0, 3).map(point => <PointRow key={point.id} point={point} small/>)}</SurfaceCard>
    <SurfaceCard>
      <AppText size="card">ที่มาของคะแนนจำลอง</AppText>
      {difficulty.factors.map(factor => <View key={factor.label} style={spread}>
        <AppText>{factor.label} · {factor.value}</AppText>
        <AppText accent>+{factor.contribution}</AppText>
      </View>)}
    </SurfaceCard>
    <GlassButton label="ศึกษาภาพเส้นทาง" icon="arrow" onPress={() => open('learning')}/>
  </StudyPage>;
}

function Learning() {
  const open = useOpen();
  const { preparation: { lessons, progress } } = usePlan();
  const [filter, setFilter] = useState(0);
  return <StudyPage heading="เรียนรู้เส้นทางก่อนขับ">
    <View style={row}>
      <Icon name="layers"/>
      <AppText size="title">Visual Learning</AppText>
    </View>
    <RouteStrip/>
    <Filters labels={['บทเรียน', 'ภาพเส้นทาง', 'ป้ายจราจร', 'ช่องทาง']} current={filter} select={setFilter}/>
    <Progress lessons/>
    <View style={spread}>
      <AppText size="heading">บทเรียนสำหรับเส้นทางนี้</AppText>
      <AppText size="label" muted>ทั้งหมด {lessons.length} บท</AppText>
    </View>
    {lessons.map((lesson, index) => (!filter || lesson.category === filter) &&
      <Pressable key={lesson.id} onPress={() => open('lesson', index)}>
        <SurfaceCard>
          <View style={row}>
            <View style={{ width: '39%' }}><Scene asset={lesson.asset} height={76}/></View>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={row}>
                <Badge number={index + 1}/>
                <View style={{ flex: 1 }}><AppText size="card">{lesson.title}</AppText></View>
              </View>
              <AppText muted size="label">{lesson.description}</AppText>
              <AppText size="label" accent={progress.reviewed.includes(lesson.id)}>
                {progress.reviewed.includes(lesson.id) ? '✓ ทบทวนแล้ว' : 'ยังไม่เริ่ม'}
              </AppText>
            </View>
            <AppText muted>›</AppText>
          </View>
        </SurfaceCard>
      </Pressable>)}
  </StudyPage>;
}

function Review({ id }: {id: string}) {
  const { preparation, review } = usePlan();
  const done = preparation.progress.reviewed.includes(id);
  return <GlassButton label={done ? 'ทบทวนแล้ว' : 'ทำเครื่องหมายว่าทบทวนแล้ว'}
    icon="check" onPress={done ? undefined : () => review(id)}/>;
}

function Lesson({ index }: {index: number}) {
  const { preparation: { lessons } } = usePlan();
  const [current, setCurrent] = useState(index);
  const lesson = lessons[current]!;
  return <StudyPage heading="Visual Learning" compact>
    <RouteStrip/>
    <Scene asset={lesson.asset} height={220}/>
    <SurfaceCard>
      <AppText size="heading">{current + 1}. {lesson.title}</AppText>
      <AppText>{lesson.description}</AppText>
      <AppText muted>ภาพประกอบจำลองสำหรับศึกษาขณะจอดรถ</AppText>
    </SurfaceCard>
    <Review id={lesson.id}/>
    <Filters labels={lessons.map((_, i) => String(i + 1))} current={current} select={setCurrent}/>
    <Progress lessons/>
  </StudyPage>;
}

function Points() {
  const { pair, preparation: { points, route, difficulty } } = usePlan();
  const open = useOpen();
  const [filter, setFilter] = useState(0);
  return <StudyPage heading="ศึกษาก่อนออกเดินทาง">
    <AppText size="heading">จุดสำคัญบนเส้นทาง</AppText>
    <SurfaceCard>
      <View style={row}>
        <View style={{ width: '35%' }}><StudyMap small open={index => open('point', index)}/></View>
        <View style={{ flex: 1, gap: 4 }}>
          <AppText size="card">{title(pair)}</AppText>
          <AppText>{route.distance} กม. · {route.time} นาที</AppText>
          <AppText accent>ความยาก {difficulty.score}/10</AppText>
        </View>
      </View>
    </SurfaceCard>
    <Filters labels={['ทั้งหมด', 'ทางแยก', 'เตรียมตัว', 'ทางด่วน'].map((label, i) =>
      label + ' (' + points.filter(point => !i || point.group === i).length + ')')} current={filter} select={setFilter}/>
    {points.filter(point => !filter || point.group === filter).map(point =>
      <SurfaceCard key={point.id}><PointRow point={point}/></SurfaceCard>)}
    <StudyMap open={index => open('point', index)}/>
  </StudyPage>;
}

function PointDetail({ index }: {index: number}) {
  const { colors } = useAppTheme();
  const open = useOpen();
  const point = usePlan().preparation.points[index]!;
  return <StudyPage heading="รายละเอียดจุดสำคัญ" compact>
    <Scene asset={point.asset} height={170}/>
    <View style={row}>
      <Badge number={index + 1} color={colors.danger}/>
      <AppText size="heading">{point.category}</AppText>
    </View>
    <AppText muted>ระยะ {point.distance} กม. จากต้นทาง</AppText>
    <View style={{ backgroundColor: colors.danger + '18', borderRadius: 18, padding: 14, gap: 6 }}>
      <View style={row}>
        <Icon name="error" color={colors.dangerText}/>
        <AppText size="card">สิ่งที่ควรสังเกตในภาพจำลอง</AppText>
      </View>
      {point.junction.steps.map(step => <AppText key={step}>• {step}</AppText>)}
    </View>
    <AppText size="heading">ภาพรวมทางแยก</AppText>
    <Scene asset={point.junction.diagram === 'left' ? 'crossing' : point.junction.diagram} height={152}/>
    <GlassButton label="ดูแนวช่องทางแบบละเอียด" icon="arrow" onPress={() => open('junction', index)}/>
  </StudyPage>;
}

function Junction({ index }: {index: number}) {
  const { colors } = useAppTheme();
  const { preparation: { points } } = usePlan();
  const [current, setCurrent] = useState(index);
  const [view, setView] = useState(0);
  const point = points[current]!;
  const { lane, diagram, steps } = point.junction;
  return <StudyPage heading="แนวช่องทางและทางแยก" compact>
    <Filters labels={['แผนผังช่องทาง', 'ภาพตัวอย่าง']} current={view} select={setView}/>
    <Scene asset={view ? point.asset : diagram} height={184} direction={view ? undefined : lane.direction}/>
    <View style={spread}>
      <AppText size="heading">{point.category}</AppText>
      <AppText muted>{point.distance} กม.</AppText>
    </View>
    <AppText accent>ทิศจำลอง {lane.direction} · {lane.lanes} ช่องทาง · ขับชิดซ้าย</AppText>
    <SurfaceCard>
      {steps.map((step, i) => <View key={step} style={{ ...row, minHeight: 38 }}>
        <Badge number={i + 1}/>
        <Icon name={(['road', 'arrow', 'routes'] as const)[i]!} color={colors.accentText}/>
        <View style={{ flex: 1 }}><AppText>{step}</AppText></View>
        <AppText size="label" muted>{['ก่อนถึง', 'ที่จุด', 'หลังผ่าน'][i]}</AppText>
      </View>)}
    </SurfaceCard>
    <View style={{ backgroundColor: colors.primary + '18', padding: 12, borderRadius: 16 }}>
      <AppText size="label">ศึกษาขณะจอดรถเท่านั้น ภาพนี้ไม่ใช่คำแนะนำการใช้เลนจริง</AppText>
    </View>
    <Review id={point.id}/>
    <View style={spread}>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }} disabled={!current} onPress={() => setCurrent(current - 1)}>
        <AppText accent={current > 0} muted={!current}>‹ ก่อนหน้า</AppText>
      </Pressable>
      <AppText>{current + 1}/{points.length}</AppText>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }} disabled={current === points.length - 1}
        onPress={() => setCurrent(current + 1)}>
        <AppText accent={current < points.length - 1} muted={current === points.length - 1}>ถัดไป ›</AppText>
      </Pressable>
    </View>
  </StudyPage>;
}

export default function Preparation() {
  const { routeId, draft } = useLocalSearchParams<{routeId?: string; draft?: string}>();
  const selection = editSelection(draft) ?? (routeId && tripSelection(routeId));
  return selection ? <PreparationScope selection={selection}><PreparationScreen/></PreparationScope> : <PreparationScreen/>;
}

function PreparationScreen() {
  const open = useOpen();
  const { screen, index } = useLocalSearchParams<{ screen?: Screen; index?: string }>();
  const { preparation, key: planKey } = usePlan();
  const { vehicle } = useSettings().settings;
  const count = screen === 'lesson' ? preparation.lessons.length : preparation.points.length;
  const position = Math.max(0, Math.min(count - 1, Math.trunc(Number(index) || 0)));
  switch (screen) {
    case 'departure': return <DeparturePlanner key={planKey}/>;
    case 'cost': return <TripCostCalculator key={planKey + JSON.stringify(vehicle)}/>;
    case 'progress': return <RouteLearning open={open}/>;
    case 'destination': return <Destination open={open}/>;
    case 'parking': return <Parking open={open}/>;
    case 'entrance': return <Entrance index={position}/>;
    case 'rehearsal': return <Rehearsal key={planKey}/>;
    case 'difficulty': return <Difficulty/>;
    case 'learning': return <Learning/>;
    case 'lesson': return <Lesson index={position}/>;
    case 'points': return <Points/>;
    case 'point': return <PointDetail index={position}/>;
    case 'junction': return <Junction index={position}/>;
    default: return <Hub/>;
  }
}
