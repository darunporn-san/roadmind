import { usePlan, places, styles, avoid } from '../planning/state';
import { useState } from 'react';
import { month, summary } from '@/shared/coreFixtures';
import { useTrip } from '@/shared/intelligence/TripState';
import { useSettings, themes } from '../settings/state';
import { useRouter } from 'expo-router';
import { Image, Pressable, Text, View, useWindowDimensions } from 'react-native';

import { messages } from '@/shared/strings';
import { useAppTheme, useThemePreference } from '@/shared/theme/useAppTheme';
import { GlassButton } from './Controls';
import { GlassSurface } from './GlassSurface';
import { Icon, type IconName } from './Icon';
import { AppText, MetricGroup, PreviewPage, RouteCard, SimulatedMap, SurfaceCard, drivingSheetOverlap, row, spread } from './PreviewParts';
import { GlassBottomSheet, SpeedIndicator } from './Surfaces';

const trips = [
  ['บ้าน → ที่ทำงาน', '34 กม. · 58 นาที · 22 เที่ยว', 92, 'home'],
  ['ที่ทำงาน → บ้าน', '35 กม. · 65 นาที · 20 เที่ยว', 90, 'bag'],
] as const;

export function HomePreview() {
  const trip = useTrip();
  const { vehicle } = useSettings().settings;
  const stats = [
    ['road', month.distance + ' กม.', 'ระยะทางทั้งหมด'],
    ['drive', month.trips.length + ' เที่ยว', 'การเดินทาง'],
    ['layers', '38 เส้น', 'ถนนที่รู้จัก'],
    ['wallet', summary(2, vehicle).expense, 'ค่าเดินทาง'],
  ] as const;

  const { colors } = useAppTheme();
  const router = useRouter();
  const compact = useWindowDimensions().width < 360;
  return (
    <PreviewPage icon="bell" subtitle="เพื่อนร่วมทางสำหรับคนขับรถ">
      <View>
        <SimulatedMap />
        <GlassSurface variant="glassElevated" style={{ marginTop: -10, gap: 6, padding: 8 }}>
          <View style={spread}>
            <AppText size="card">ภาพรวมเดือนนี้</AppText>
            <AppText size="label" muted>ธันวาคม 2569</AppText>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
            {stats.map(([icon, value, label]) => (
              <View key={label} style={{ width: '48%', minHeight: 60 }}>
                <Pressable disabled={icon !== 'layers' && icon !== 'wallet'}
                  onPress={() => router.push(icon === 'layers' ? '/road-knowledge' : '/expenses')}>
                <SurfaceCard>
                  <View style={row}>
                    {!compact && <Icon name={icon} color={colors.accentText} />}
                    <View style={{ flex: 1 }}>
                      <AppText size="label" muted>{label}</AppText>
                      <AppText size={compact ? "card" : "heading"}>{value}</AppText>
                    </View>
                  </View>
                </SurfaceCard>
                </Pressable>
              </View>
            ))}
          </View>
        </GlassSurface>
      </View>
      <GlassSurface variant="glassElevated" style={{ padding: 4, borderRadius: 30 }}>
        <GlassButton icon="arrow" label={trip.live ? 'ดูการเดินทางปัจจุบัน' : 'เริ่มขับรถ'}
          onPress={trip.live ? () => router.navigate('/drive') : trip.start} />
      </GlassSurface>
      <View style={spread}>
        <AppText size="heading">เส้นทางประจำ</AppText>
        <Pressable onPress={() => router.push('/frequent-routes')} style={{ minHeight: 40, justifyContent: 'center' }}>
          <AppText size="label" accent>ดูทั้งหมด ›</AppText>
        </Pressable>
      </View>
      <View style={{ gap: 6 }}>
        {trips.map(([name, detail, percent, icon]) => (
          <RouteCard key={name} {...{ name, detail, percent, icon }} />
        ))}
      </View>
    </PreviewPage>
  );
}

export function DrivePreview() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const trip = useTrip();
  const { state, running } = trip;
  return (
    <PreviewPage hideHeader>
      <View>
        <SimulatedMap drive />
        <Pressable accessibilityRole="button" accessibilityLabel="ดูการเดินทางปัจจุบัน" onPress={() => router.push('/active-trip')}
          style={{ position: 'absolute', top: 6, left: 12, right: 12, padding: 16,
          backgroundColor: colors.drivingPanel, borderRadius: 18 }}>
          <View style={row}>
            <Icon name="arrow" color={colors.drivingText} />
            <Text style={{ fontSize: 19, fontWeight: "700", color: colors.drivingText }}>
              {trip.live ? trip.status : 'ขับตรงไปบนถนนสุขาภิบาล 5'}
            </Text>
          </View>
          <Text style={{ color: colors.drivingText }}>{trip.live ? 'ดูการเดินทางปัจจุบัน' : '1.2 กม. · ' + messages.preview} ›</Text>
        </Pressable>
      </View>
      <View style={{ marginTop: -drivingSheetOverlap, gap: 10 }}>
      <GlassBottomSheet>
        <View style={spread}>
          <SpeedIndicator speed={trip.speed} />
          <View style={{ flex: 1 }}>
            {([['routes', 'ระยะทาง', trip.distance], ['clock', 'ระยะเวลา', trip.duration]] as const).map(([icon, label, value]) => (
              <View key={icon} style={{ ...row, paddingVertical: 6, borderBottomWidth: 1, borderColor: colors.border }}>
                <Icon name={icon} color={colors.accentText} />
                <View>
                  <AppText muted size="label">{label}</AppText>
                  <AppText size="heading">{state === 'stopped' ? '—' : value}</AppText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </GlassBottomSheet>
      <GlassBottomSheet>
        <View style={spread}>
          {([[running ? 'pause' : 'arrow', trip.action], ['stop', 'จบการเดินทาง'], ['routes', 'เส้นทาง']] as const).map(([icon, label]) => (
            <Pressable key={icon} accessibilityRole="button" disabled={icon === "stop" && state === "stopped"}
              accessibilityLabel={icon === 'routes' ? 'ดูเส้นทาง' : label}
              onPress={() => {
                if (icon === 'stop') {
                  const target = trip.stop();
                  if (target) router.push(target);
                }
                else if (icon === 'routes') router.navigate('/routes');
                else trip.toggle();
              }}
              style={{ flex: 1, alignItems: "center", minHeight: 48, gap: 6 }}>
              <View style={{ padding: 12, borderRadius: 24, backgroundColor: icon === "stop" ? colors.danger : colors.surfaceSecondary }}>
                <Icon name={icon} color={icon === "stop" ? colors.drivingText : colors.text} />
              </View>
              <AppText size="label">{label}</AppText>
            </Pressable>
          ))}
        </View>
      </GlassBottomSheet>
      {trip.live && <GlassButton label="ยกเลิกการเดินทาง" onPress={trip.cancel} />}
      </View>
    </PreviewPage>
  );
}

export function RoutesPreview() {
  const { colors } = useAppTheme();
  const plan = usePlan();
  const router = useRouter();
  const filter = plan.filter ? plan.filter - 1 : [0, 1, 3][plan.index]!;
  const selected = plan.index;
  const endpoints = plan.pair.map(id => places[id]!.join(" · "));
  return (
    <PreviewPage title="เส้นทาง" subtitle={messages.preview}>
      <SurfaceCard>
        <View style={row}>
          <View style={{ flex: 1 }}>
            {endpoints.map((place, index) => (
              <Pressable key={place} onPress={() => router.push({pathname:'/location-search',params:{slot:index}})} style={{ ...row, minHeight: 35, borderBottomWidth: index ? 0 : 1, borderColor: colors.border }}>
                <Icon name="pin" color={index ? colors.alert : colors.accentText} />
                <AppText size="card">{place}</AppText>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="สลับจุดหมาย" onPress={() => plan.choose(0,plan.pair[1])}
            style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center' }}>
            <AppText size="heading">⇅</AppText>
          </Pressable>
        </View>
      </SurfaceCard>
      <Filters labels={["เร็วที่สุด", "ขับง่าย", "คุ้นเคย", "ประหยัด"]} active={filter} onChange={value => plan.rank(value + 1)} />
      <SimulatedMap comparison labels={plan.labels} />
      {plan.options.map(({name, time: duration, distance, toll, percent, icon}, index) => (
        <Pressable key={name} onPress={() => { plan.rank([1, 3, 4][index]!); router.push('/route-comparison'); }} accessibilityRole="button">
          <RouteCard name={'เส้นทาง' + name} duration={duration} detail={Math.floor(distance) + ' กม. · ' + (toll ? 'ทางด่วน ฿' + toll : 'ไม่มีทางด่วน')}
            percent={percent} icon={icon} selected={selected === index} />
        </Pressable>
      ))}
      <View style={spread}>
        <Pressable style={{minHeight:48,justifyContent:'center'}} onPress={()=>router.push('/location-search')}><AppText accent>ค้นหาสถานที่</AppText></Pressable>
        <Pressable style={{minHeight:48,justifyContent:'center'}} onPress={()=>router.push('/saved-routes')}><AppText accent>เส้นทางที่บันทึก</AppText></Pressable>
      </View>
    </PreviewPage>
  );
}

export function Filters({ labels, active, onChange }: { labels: string[]; active: number; onChange: (index: number) => void }) {
  const { colors, glass, typography } = useAppTheme();
  return (
    <View style={row}>
      {labels.map((label, index) => (
        <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: active === index }} onPress={() => onChange(index)} style={{
          flex: 1, alignItems: "center", justifyContent: "center", minHeight: 44,
          borderRadius: glass.cardRadius, backgroundColor: index === active ? colors.primaryPressed : colors.surface,
        }}>
          <Text style={{ fontSize: typography.label, color: index === active ? colors.drivingText : colors.text }}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function HistoryPreview() {
  const router = useRouter();
  const { colors, dark } = useAppTheme();
  const [filter, setFilter] = useState(2);
  const data = summary(filter, useSettings().settings.vehicle);
  return (
    <PreviewPage title="ประวัติการเดินทาง" icon="calendar" subtitle={messages.preview}>
      <Filters labels={["วันนี้", "สัปดาห์นี้", "เดือนนี้", "ทั้งหมด"]} active={filter} onChange={setFilter} />
      <SurfaceCard>
        <View style={spread}><AppText size="card">ธันวาคม 2569</AppText>
          <Pressable accessibilityRole="button" onPress={() => router.push('/monthly-report')}><AppText accent>รายงานรายเดือน</AppText></Pressable>
        </View>
        <MetricGroup items={[[ 'drive', String(data.trips.length), 'เที่ยว'], ['road', String(data.distance), 'กม.'], ['clock', data.duration, 'ชม.'], ['wallet', data.expense, 'ค่าเดินทาง']]} />
        <View style={spread}>
          {data.weeks.map((distance, index) => (
            <View key={index} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={{ height: 80, justifyContent: 'flex-end', width: '75%' }}>
                <View style={{ height: distance / Math.max(...month.weeks) * 80, backgroundColor: colors.familiar, opacity: 0.65, borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />
              </View>
              <AppText size="label">W{index + 1}</AppText>
            </View>
          ))}
        </View>
      </SurfaceCard>
      <AppText size="heading">รายการการเดินทาง</AppText>
      {data.trips.slice(0, 3).map(({ name, distance, minutes, time, day, id }) => (
        <Pressable key={id} accessibilityRole="button" onPress={() => router.push({ pathname: '/trip-detail', params: { id } })}>
          <SurfaceCard>
          <View style={row}>
            <Image source={dark ? require('../icons/map-dark.png') : require('../icons/map-light.png')}
              style={{ width: 64, height: 58, borderRadius: 10 }} />
            <View style={{ flex: 1 }}>
              <AppText size="card">{name}</AppText>
              <AppText muted size="label">{day === 29 ? 'วันนี้' : 'เมื่อวาน'} · {time}</AppText>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText size="label">{distance} กม.</AppText>
              <AppText size="label">{minutes} นาที</AppText>
            </View>
            <AppText size="heading" muted>›</AppText>
          </View>
        </SurfaceCard>
        </Pressable>
      ))}
      {__DEV__ && <GlassButton label="GPS Simulator" onPress={() => router.push('/gps-simulator')} />}
    </PreviewPage>
  );
}

const settings = [
  ['drive', 'ข้อมูลรถยนต์', '/vehicle-settings'],
  ['road', 'รูปแบบการขับรถ', '/driving-profile'],
  ['layers', 'ระบบอัตโนมัติ', '/automation'],
  ['sound', 'การแจ้งเตือนด้วยเสียง', '/voice-settings'],
  ['moon', 'ธีมและการแสดงผล', '/appearance'],
  ['shield', 'ความเป็นส่วนตัว', '/privacy-backup'],
  ['wallet', 'สำรองและกู้คืนข้อมูล', '/privacy-backup'],
] as const;

export function ProfilePreview() {
  const plan = usePlan();
  const router = useRouter();
  const { colors, touchTarget } = useAppTheme();
  const { mode } = useThemePreference();
  const { vehicle, voice, detection } = useSettings().settings;
  const details = {
    drive: vehicle.name,
    road: 'เน้น' + styles[plan.style] + avoid.map((label, i) => plan.flags[i] ? ' · หลีกเลี่ยง' + label : '').join(''),
    layers: detection ? 'ตรวจจับการเดินทาง · จำลอง' : 'ปิดการตรวจจับ',
    sound: voice ? 'ภาษาไทย' : 'ปิดเสียง',
    moon: themes.find(([value]) => value === mode)?.[1],
    shield: 'ข้อมูลอยู่ในเครื่อง',
    wallet: '',
  };
  return (
    <PreviewPage title="โปรไฟล์" icon="gear" subtitle={messages.preview}>
      <View style={row}>
        <View accessibilityLabel="ภาพรถตัวอย่าง" style={{ width: 92, height: 92, borderRadius: 46,
          alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceSecondary }}>
          <Image source={require('../icons/drive.png')} style={{ width: 66, height: 66, tintColor: colors.accentText }} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText size="heading">{vehicle.name.replace('Camry Hybrid', 'Camry\nHybrid')} {vehicle.year}</AppText>
          <AppText muted>รถส่วนตัวของคุณ</AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="แก้ไขรถยนต์" onPress={() => router.push('/vehicle-settings')}
          style={{ minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' }}>
          <AppText accent size="heading">✎</AppText>
        </Pressable>
      </View>
      <View style={row}>
        {([['fuel', String(vehicle.kmPerLitre), 'กม./ลิตร'], ['wallet', '฿' + vehicle.bahtPerLitre.toFixed(2), 'บาท/ลิตร'], ['road', month.distance.toString(), 'กม./เดือน']] as const)
          .map(([icon, value, unit]) => (
            <View key={unit} style={{ flex: 1 }}>
              <SurfaceCard>
                <View style={{ alignItems: 'center', gap: 2, paddingVertical: 2 }}>
                  <Icon name={icon} color={colors.accentText} />
                  <AppText size="heading">{value}</AppText>
                  <AppText size="label">{unit}</AppText>
                </View>
              </SurfaceCard>
            </View>
          ))}
      </View>
      <SurfaceCard>
        {settings.map(([icon, title, path]) => (
          <Pressable key={title} accessibilityRole="button" onPress={() => router.push(path)}
            style={{ ...row, minHeight: 52, paddingHorizontal: 8, borderBottomWidth: 1, borderColor: colors.border }}>
            <Icon name={icon} />
            <View style={{ flex: 1 }}>
              <AppText size="card">{title}</AppText>
              {details[icon] && <AppText size="label" muted>{details[icon]}</AppText>}
            </View>
            <AppText size="heading">›</AppText>
          </Pressable>
        ))}
      </SurfaceCard>
    </PreviewPage>
  );
}
