import { useState, type PropsWithChildren } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GlassButton } from '../components/Controls';
import { GlassSurface } from '../components/GlassSurface';
import { Icon, type IconName } from '../components/Icon';
import { AppText, MapLines, row, spread, SurfaceCard } from '../components/PreviewParts';
import { MockMap, Page } from '../intelligence/Parts';
import { places, usePlan } from '../planning/state';
import { paths } from '../planning/Visuals';
import { useAppTheme } from '../theme/useAppTheme';
import { destinationPreview, type ParkingLocation } from './arrivalFixtures';
import { Badge, Filters, Scene } from './Parts';

type Navigation = { open: (page: 'parking' | 'entrance' | 'rehearsal', index?: number) => void };
const center = { alignItems: 'center', justifyContent: 'center' } as const;

export function PrepPage({ heading, subtitle, children }: PropsWithChildren<{heading: string; subtitle: string}>) {
  const router = useRouter();
  return <Page active="routes" title={heading} header={<View style={row}>
    <Pressable accessibilityLabel="ย้อนกลับ" onPress={() => router.back()}
      style={{ ...center, width: 48, height: 56 }}>
      <AppText size="title">‹</AppText>
    </Pressable>
    <View style={{ flex: 1, marginRight: 40 }}>
      <AppText size="card">Road<AppText size="card" accent>Mind</AppText></AppText>
      <AppText size="heading">{heading}</AppText>
      <AppText size="label" muted>{subtitle} · จำลอง</AppText>
    </View>
  </View>}>{children}</Page>;
}

function Menu({ icon, title, note, onPress }: {icon: IconName; title: string; note: string; onPress: () => void}) {
  const { colors } = useAppTheme();
  return <Pressable style={{ ...row, minHeight: 60 }} onPress={onPress}>
    <View style={{ ...center, width: 42, height: 42, borderRadius: 12, backgroundColor: colors.primary + '20' }}>
      <Icon name={icon} color={colors.accentText}/>
    </View>
    <View style={{ flex: 1 }}>
      <AppText size="card">{title}</AppText>
      <AppText muted size="label">{note}</AppText>
    </View>
    <AppText size="heading">›</AppText>
  </Pressable>;
}

export function Destination({ open }: Navigation) {
  const { pair, index, labels, preparation: { route } } = usePlan();
  const { colors } = useAppTheme();
  const preview = destinationPreview(places[pair[1]]!);
  const [showMap, setShowMap] = useState(false);
  const [image, setImage] = useState(false);
  return <PrepPage heading="เตรียมตัวก่อนถึง" subtitle="ทางเข้า ที่จอดรถ และจุดสังเกต">
    <Pressable onPress={() => setShowMap(!showMap)}>
      {showMap ? <MockMap height={174} paths={[{ color: colors.primary, points: [...paths[index]!] }]}>
        <View style={{ position: 'absolute', left: '16%', top: '8%' }}><AppText>{labels.origin}</AppText></View>
        <View style={{ position: 'absolute', left: '65%', top: '62%' }}><Icon name="pin" color={colors.danger}/></View>
      </MockMap> : <Scene asset={image ? 'gate' : preview.image} height={174}>
        <View style={{ position: 'absolute', bottom: 0, width: '100%', padding: 12, backgroundColor: '#0B1627BF' }}>
          <Text style={{ fontSize: 22, fontWeight: 'bold', color: colors.drivingText }}>{preview.name}</Text>
          <Text style={{ fontSize: 15, color: colors.drivingText }}>{preview.address} · ภาพจำลอง</Text>
        </View>
      </Scene>}
    </Pressable>
    <GlassSurface variant="glassElevated" style={{ padding: 10 }}>
      <View style={spread}>
        {(['drive', 'clock', 'bag'] as const).map((icon, i) => <View key={icon} style={{ ...row, gap: 4 }}>
          <Icon name={icon} color={colors.primary}/>
          <View>
            <AppText size="label" muted>{['ระยะทาง', 'เวลาโดยประมาณ', 'ที่จอดรถ'][i]}</AppText>
            <AppText>{[route.distance + ' กม.', route.time + ' นาที', preview.parking.length + ' โซน'][i]}</AppText>
          </View>
        </View>)}
      </View>
    </GlassSurface>
    <SurfaceCard>
      <Menu icon="pin" title="ภาพรวมการเข้าถึง" note="เส้นทางและจุดสังเกต" onPress={() => setShowMap(!showMap)}/>
      {showMap && <View style={{ gap: 6 }}>
        <AppText accent>{route.name} · {labels.origin} → {preview.name}</AppText>
        {preview.entrances.map(item => <AppText key={item.name}>{item.name} · {item.landmark}</AppText>)}
        <GlassButton label="ดูวิธีเข้าที่จอดรถ" onPress={() => open('entrance')}/>
      </View>}
      <Menu icon="drive" title="ข้อมูลที่จอดรถ" note="โซน ค่าจอด และความยาก" onPress={() => open('parking')}/>
      <Menu icon="layers" title="ภาพบริเวณจุดหมาย" note="สลับภาพอาคารและทางเข้าจำลอง"
        onPress={() => { setImage(!image); setShowMap(false); }}/>
      <Menu icon="arrow" title="คำแนะนำก่อนถึง" note="จุดรับส่งและข้อควรระวัง"
        onPress={() => Alert.alert('คำแนะนำจำลอง', preview.notes.join('\n'))}/>
    </SurfaceCard>
    <GlassButton label="ดูเส้นทางพร้อมจุดหมาย" icon="arrow" onPress={() => open('rehearsal')}/>
    <Menu icon="pin" title="วิธีเข้าที่จอดรถ" note="แผนผังโซน P1 จำลอง" onPress={() => open('entrance')}/>
  </PrepPage>;
}

function Zone({ location, open }: {location: ParkingLocation; open: () => void}) {
  const { colors } = useAppTheme();
  return <Pressable onPress={open} style={{ ...row, minHeight: 56 }}>
    <View style={{ ...center, backgroundColor: colors.primaryPressed, width: 44, height: 32, borderRadius: 9 }}>
      <Text style={{ color: colors.drivingText, fontSize: 17, fontWeight: 'bold' }}>{location.zone}</Text>
    </View>
    <View style={{ flex: 1 }}>
      <AppText size="card">{location.name} ({location.floors})</AppText>
      <AppText size="label" muted>{location.type} · เดิน {location.walkingMeters} ม.</AppText>
    </View>
    {location.zone === 'P1' && <AppText accent size="label">แนะนำ</AppText>}
    <AppText>›</AppText>
  </Pressable>;
}

export function Parking({ open }: Navigation) {
  const { pair } = usePlan();
  const { colors } = useAppTheme();
  const { name, parking } = destinationPreview(places[pair[1]]!);
  const [map, setMap] = useState(false);
  const main = parking[0]!;
  return <PrepPage heading="ข้อมูลที่จอดรถ" subtitle={name}>
    <Pressable onPress={() => setMap(!map)} accessibilityLabel="สลับภาพและแผนผังที่จอดรถ">
      {map ? <Floor location={main}/> : <Scene asset="garage" height={152}>
        <View style={{ position: 'absolute', top: '17%', alignSelf: 'center' }}>
          <Text style={{ color: colors.drivingText, fontWeight: 'bold' }}>P ที่จอดรถ ↑</Text>
        </View>
        <GlassSurface variant="glassOverlay" style={{ position: 'absolute', bottom: 8, right: 8, padding: 8 }}>
          <AppText accent size="label">ดูแผนผัง</AppText>
        </GlassSurface>
      </Scene>}
    </Pressable>
    <SurfaceCard>
      <AppText size="card">ความยากในการจอด</AppText>
      <View style={spread}>
        <AppText size="title" accent>3 / 10</AppText>
        <AppText>ค่อนข้างง่าย · จำลอง</AppText>
      </View>
      <View style={{ ...row, gap: 4 }}>
        {Array.from({ length: 10 }, (_, i) => <View key={i} style={{
          height: 9, flex: 1, borderRadius: 6, backgroundColor: i < 3 ? colors.familiar : colors.border,
        }}/>)}
      </View>
    </SurfaceCard>
    <View style={spread}>
      <AppText size="heading">โซนที่จอดรถ</AppText>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }} onPress={() => open('entrance')}>
        <AppText accent size="label">ดูวิธีเข้า ›</AppText>
      </Pressable>
    </View>
    <SurfaceCard>
      {parking.map((zone, i) => <Zone key={zone.zone} location={zone} open={() => open('entrance', i)}/>)}
    </SurfaceCard>
    <GlassSurface variant="glassElevated" style={{ padding: 12, backgroundColor: colors.surfaceSecondary }}>
      <View style={row}>
        <Icon name="clock" color={colors.primary}/>
        <AppText size="card">ค่าจอด</AppText>
        <View style={{ flex: 1 }}><AppText size="label">{main.fee}</AppText></View>
      </View>
      <AppText size="label">เปิด {main.hours} · {main.restriction}</AppText>
      <AppText muted size="label">ข้อมูลจำลอง · ไม่ทราบจำนวนที่ว่าง</AppText>
    </GlassSurface>
  </PrepPage>;
}

function Floor({ location }: {location: ParkingLocation}) {
  const { colors, dark } = useAppTheme();
  const left = location.entrance.direction === 'ซ้าย';
  return <View style={{ height: 184, borderRadius: 18, backgroundColor: colors.surfaceSecondary, padding: 12 }}>
    <View style={{ flex: 1, borderRadius: 18, backgroundColor: dark ? '#324860' : '#91A8C1', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: '6%', top: '8%', width: '88%', height: '84%', borderRadius: 12, borderWidth: 1, borderColor: '#FFFFFFCC' }}/>
      {[14, 42, 70].map(top => <View key={top} style={{
        position: 'absolute', top: top + '%', left: '14%', right: '14%', height: 22, flexDirection: 'row',
      }}>
        {Array.from({ length: 14 }, (_, i) => <View key={i} style={{ borderColor: '#FFFFFFCC', borderWidth: 1, flex: 1 }}/>)}
      </View>)}
      <View style={{ flex: 1, transform: [{ scaleX: left ? -1 : 1 }] }}>
        <MapLines weight={5} paths={[{ color: '#00A86B', points: [[7, 83], [78, 83], [84, 74], [84, 25], [78, 12], [62, 12]] }]}/>
      </View>
      <View style={{ position: 'absolute', top: '35%', alignSelf: 'center', padding: 8, borderRadius: 12, backgroundColor: colors.primaryPressed }}>
        <Text style={{ color: colors.drivingText, fontSize: 19, fontWeight: 'bold', textAlign: 'center' }}>{location.zone}</Text>
        <Text style={{ color: colors.drivingText }}>{location.floors}</Text>
      </View>
      <View style={{ position: 'absolute', bottom: 4, [left ? 'right' : 'left']: 4, backgroundColor: colors.surface, padding: 4, borderRadius: 8 }}>
        <AppText size="label">เข้า {left ? '←' : '→'}</AppText>
      </View>
      <View style={{ position: 'absolute', top: 4, right: 4, padding: 4, backgroundColor: colors.surface, borderRadius: 8 }}>
        <AppText size="label">ไปอาคาร</AppText>
      </View>
    </View>
  </View>;
}

export function Entrance({ index }: {index: number}) {
  const { pair } = usePlan();
  const { colors } = useAppTheme();
  const { name, parking } = destinationPreview(places[pair[1]]!);
  const zone = parking[index] ?? parking[0]!;
  const [tab, setTab] = useState(0);
  const [step, setStep] = useState(0);
  const { steps } = zone.entrance;
  return <PrepPage heading="วิธีเข้าที่จอดรถ" subtitle={name + ' · ' + zone.zone + ' (' + zone.floors + ')'}>
    <Filters labels={['แผนผัง', 'ขั้นตอน', 'ภาพจำลอง']} current={tab} select={setTab}/>
    {tab === 0 ? <Floor location={zone}/> : tab === 1 ? <SurfaceCard>
      <AppText size="heading">{step + 1}. {steps[step]!.title}</AppText>
      <AppText>{steps[step]!.note}</AppText>
      <AppText muted>ตรวจสอบป้ายและทางเข้าจริงก่อนเลี้ยว</AppText>
    </SurfaceCard> : <Scene asset={steps[step]!.asset} height={184}/>}
    <AppText size="heading">ขั้นตอนการเข้าที่จอด (โซน {zone.zone})</AppText>
    <SurfaceCard>
      {steps.map((item, i) => <Pressable key={item.title} style={{ ...row, minHeight: 62 }}
        onPress={() => { setStep(i); setTab(1); }}>
        <Badge number={i + 1} color={colors.familiar}/>
        <View style={{ width: '29%' }}><Scene asset={item.asset} height={52}/></View>
        <View style={{ flex: 1 }}>
          <AppText size="card" accent={tab !== 0 && step === i}>{item.title}</AppText>
          <AppText size="label" muted>{item.note}</AppText>
        </View>
        <AppText>›</AppText>
      </Pressable>)}
    </SurfaceCard>
    <AppText muted size="label">ทิศทางและจุดสังเกตจำลอง · ตรวจสอบป้ายจริงก่อนเข้า</AppText>
  </PrepPage>;
}
