import { useState, type PropsWithChildren } from 'react';
import { Image, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, row, spread, SurfaceCard } from '../components/PreviewParts';
import { GlassButton } from '../components/Controls';
import { GlassSurface } from '../components/GlassSurface';
import { Icon, type IconName } from '../components/Icon';
import { money } from '../intelligence/fixtures';
import { MockMap } from '../intelligence/Parts';
import { usePlan, title } from '../planning/state';
import { paths } from '../planning/Visuals';
import { useSettings } from '../settings/state';
import { useAppTheme } from '../theme/useAppTheme';
import { PrepPage } from './Arrival';
import { Filters, RouteStrip } from './Parts';
import { bangkok, checklist, costInputs, departureTime, estimateCost, initialPlan, type DeparturePlan } from './estimates';
import { learningProgress } from './learning';
import { rehearse } from './rehearsalModel';

const center = { alignItems: 'center', justifyContent: 'center' } as const;
const field = { ...row, minHeight: 48, flex: 1, paddingHorizontal: 9, borderRadius: 14 };

function Ring({ percent, size = 84 }: {percent: number; size?: number}) {
  const { colors } = useAppTheme();
  return <View style={{ ...center, width: size, height: size }}>
    {Array.from({ length: 60 }, (_, i) => <View key={i} style={{
      position: 'absolute', width: size / 14, height: 7,
      backgroundColor: i < percent * 0.6 ? colors.familiar : colors.border,
      transform: [{ rotate: i * 6 + 'deg' }, { translateY: 5 - size / 2 }],
    }}/>)}
    <AppText size="heading">{percent}%</AppText>
  </View>;
}

function Field({ children, onPress }: PropsWithChildren<{onPress: () => void}>) {
  const { colors } = useAppTheme();
  return <Pressable onPress={onPress} style={{ ...field, backgroundColor: colors.surfaceSecondary }}>
    {children}
  </Pressable>;
}

function Stepper({ label, value, change }: {
  label: string; value: string; change: (direction: number) => void;
}) {
  const { colors } = useAppTheme();
  return <View style={spread}>
    <AppText>{label}</AppText>
    <View style={row}>
      {[-1, 1].map(direction => <Pressable key={direction} onPress={() => change(direction)}
        accessibilityLabel={(direction < 0 ? 'ลด' : 'เพิ่ม') + label}
        style={{ ...center, width: 48, height: 48, backgroundColor: colors.primary + '16', borderRadius: 16 }}>
        <AppText size="heading" accent>{direction < 0 ? '−' : '+'}</AppText>
      </Pressable>)}
      <View style={{ width: 72, alignItems: 'flex-end' }}><AppText size="card">{value}</AppText></View>
    </View>
  </View>;
}

export function DeparturePlanner() {
  const { colors } = useAppTheme();
  const { preparation: { route }, departure, saveDeparture } = usePlan();
  const [plan, setPlan] = useState(departure ?? initialPlan);
  const [editing, setEditing] = useState(false);
  const estimate = departureTime(plan, route.time);
  const arrivalMode = plan.mode === 'arrival';
  const target = bangkok(plan.target);
  const result = bangkok(arrivalMode ? estimate.departure : estimate.arrival);
  const ready = Math.round(plan.checked.length * 100 / checklist.length);

  function adjust(minutes: number) {
    setPlan({ ...plan, target: plan.target + minutes * 60000 });
  }
  function buffer(key: 'preparation' | 'parking', delta: number) {
    setPlan({ ...plan, [key]: Math.max(0, Math.min(1440, plan[key] + delta)) });
  }

  return <PrepPage heading="วางแผนเวลาออกเดินทาง" subtitle="เวลาโดยประมาณ · กรุงเทพฯ">
    <RouteStrip/>
    <SurfaceCard>
      <Filters labels={['เลือกเวลาไปถึง', 'เลือกเวลาออกเดินทาง']} current={arrivalMode ? 0 : 1}
        select={i => setPlan({ ...plan, mode: i ? 'departure' : 'arrival', target: i ? estimate.departure : estimate.arrival })}/>
      <AppText size="card">{arrivalMode ? 'ต้องการไปถึง' : 'ต้องการออกเดินทาง'}</AppText>
      <View style={row}>
        <Field onPress={() => setEditing(!editing)}>
          <Icon name="calendar" color={colors.accentText}/>
          <AppText>{target.date}</AppText>
        </Field>
        <Field onPress={() => setEditing(!editing)}>
          <Icon name="clock" color={colors.accentText}/>
          <AppText size="card">{target.time}  ﹀</AppText>
        </Field>
      </View>
      {editing && <>
        <Stepper label="วัน" value={target.date.split(' ')[0]!} change={n => adjust(n * 1440)}/>
        <Stepper label="ชั่วโมง" value={target.time.slice(0, 2)} change={n => adjust(n * 60)}/>
        <Stepper label="นาที" value={target.time.slice(3)} change={adjust}/>
      </>}
      <View style={{ ...spread, backgroundColor: colors.primary + '16', padding: 10, borderRadius: 14 }}>
        <View style={{ flex: 1.35 }}>
          <AppText size="label">{arrivalMode ? 'ควรออกเดินทาง' : 'คาดว่าจะถึง'}</AppText>
          <AppText size="title" accent>{result.time}</AppText>
          <AppText size="label">{result.date}</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText size="label">ขับประมาณ</AppText>
          <AppText size="card">{route.time} นาที</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText size="label">ระยะทาง</AppText>
          <AppText size="card">{route.distance} กม.</AppText>
        </View>
      </View>
    </SurfaceCard>
    <View style={row}>
      {(['preparation', 'parking'] as const).map((key, i) => <View key={key} style={{ flex: 1 }}>
        <SurfaceCard>
          <View style={row}>
            <Icon name={i ? 'drive' : 'clock'} color={colors.primary}/>
            <AppText>{i ? 'เผื่อจอดรถ' : 'เผื่อเตรียมตัว'}</AppText>
          </View>
          <View style={spread}>
            {[-5, 5].map(delta => <Pressable key={delta} onPress={() => buffer(key, delta)}
              accessibilityLabel={(delta < 0 ? 'ลด' : 'เพิ่ม') + key}
              style={{ ...center, width: 44, height: 48, backgroundColor: colors.primary + '14', borderRadius: 14 }}>
              <AppText size="heading" accent>{delta < 0 ? '−' : '+'}</AppText>
            </Pressable>)}
            <AppText size="card">{plan[key]} นาที</AppText>
          </View>
        </SurfaceCard>
      </View>)}
    </View>
    <View style={spread}>
      <AppText size="heading">เตรียมตัวก่อนออกเดินทาง</AppText>
      <AppText accent>{plan.checked.length}/{checklist.length}</AppText>
    </View>
    <SurfaceCard>
      {checklist.map((label, i) => {
        const checked = plan.checked.includes(label);
        return <Pressable key={label} accessibilityRole="checkbox" accessibilityState={{ checked }}
          onPress={() => setPlan({ ...plan, checked: checked ? plan.checked.filter(item => item !== label) : [...plan.checked, label] })}
          style={{ ...row, minHeight: 48, borderBottomWidth: i === checklist.length - 1 ? 0 : 1, borderColor: colors.border }}>
          <View style={{ ...center, width: 24, height: 24, borderRadius: 6, borderWidth: 1, borderColor: colors.border,
            backgroundColor: checked ? colors.success : colors.surface }}>
            {checked && <Icon name="check" color={colors.onPrimary}/>}
          </View>
          <Icon name={(['fuel', 'gear', 'routes', 'bag', 'layers'] as const)[i]!}/>
          <AppText>{label}</AppText>
        </Pressable>;
      })}
    </SurfaceCard>
    <SurfaceCard>
      <View style={row}>
        <Ring percent={ready}/>
        <View style={{ flex: 1 }}>
          <AppText size="card">{ready === 100 ? 'พร้อมออกเดินทาง' : 'เตรียมตัวก่อนขับ'}</AppText>
          <AppText muted>เหลือ {checklist.length - plan.checked.length} รายการ</AppText>
        </View>
      </View>
    </SurfaceCard>
    <GlassButton icon="check" label={departure === plan ? 'บันทึกแผนแล้ว' : 'บันทึกแผนเตรียมตัว'}
      onPress={departure === plan ? undefined : () => saveDeparture(plan)}/>
  </PrepPage>;
}

function Amount({ label, value, change, icon }: {
  label: string; value: string; change: (value: string) => void; icon: IconName;
}) {
  const { colors } = useAppTheme();
  return <View style={{ ...field, paddingVertical: 2, backgroundColor: colors.surfaceSecondary }}>
    <Icon name={icon} color={colors.primary}/>
    <View style={{ flex: 1 }}>
      <AppText size="label" muted>{label}</AppText>
      <TextInput value={value} onChangeText={change} keyboardType="decimal-pad" accessibilityLabel={label}
        selectTextOnFocus style={{ padding: 0, minHeight: 32, fontSize: 17, fontWeight: '700', color: colors.text }}/>
    </View>
  </View>;
}

export function TripCostCalculator() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { scoped, key, pair, labels, index, options, preparation: { route } } = usePlan();
  const car = useSettings().settings.vehicle;
  const [inputs, setInputs] = useState(() => costInputs(car, route));
  const [round, setRound] = useState(false);
  const [useToll, setUseToll] = useState(route.toll > 0);
  const values = { ...inputs, toll: useToll ? inputs.toll : '0' };
  const estimate = estimateCost(route, values, round);
  const oneWay = estimateCost(route, values, false);
  const returnTrip = estimateCost(route, values, true);

  function amount(key: keyof typeof inputs, label: string, icon: IconName) {
    return <Amount icon={icon} label={label} value={inputs[key]} change={value => setInputs({ ...inputs, [key]: value })}/>;
  }
  return <PrepPage heading="คำนวณค่าเดินทาง" subtitle="ประมาณการค่าใช้จ่าย">
    <SurfaceCard>
      <View style={row}>
        <View style={{ width: '30%' }}>
          <MockMap height={74} paths={[{ color: colors.primary, points: [...paths[index]!] }]}>
            <View style={{ position: 'absolute', left: '8%', top: 2 }}><Icon name="pin" color={colors.successText}/></View>
            <View style={{ position: 'absolute', right: '12%', bottom: 2 }}><Icon name="pin" color={colors.dangerText}/></View>
          </MockMap>
        </View>
        <View style={{ flex: 1 }}>
          <AppText size="card">{title(pair)}</AppText>
          <AppText size="label" muted>{labels.origin} → {labels.destination}</AppText>
          <AppText size="label">{route.name} · {route.distance} กม. · {route.time} นาที</AppText>
        </View>
        <Pressable onPress={() => router.push({ pathname: '/route-comparison', params: { draft: scoped ? key : undefined } })} style={{ ...center, minHeight: 48 }}>
          <AppText accent size="label">แก้ไข ›</AppText>
        </Pressable>
      </View>
    </SurfaceCard>
    <SurfaceCard>
      <AppText size="card">ข้อมูลรถและอัตราการใช้งาน</AppText>
      <Pressable onPress={() => router.push('/vehicle-settings')} style={{ ...row, minHeight: 48 }}>
        <Image source={require('../planning/camry.png')} style={{ width: 80, height: 44 }} resizeMode="contain"/>
        <View style={{ flex: 1 }}>
          <AppText>{car.name}</AppText>
          <AppText size="label" muted>ปี {car.year} · {car.model} · {car.fuel}</AppText>
        </View>
        <AppText>›</AppText>
      </Pressable>
      <View style={row}>
        {amount('efficiency', 'กม./ลิตร', 'fuel')}
        {amount('price', 'บาท/ลิตร', 'wallet')}
      </View>
    </SurfaceCard>
    <SurfaceCard>
      <View style={spread}>
        <View style={{ flex: 1 }}>
          <AppText size="card">ค่าทางด่วนต่อเที่ยว</AppText>
          <Switch value={useToll} onValueChange={setUseToll} trackColor={{ true: colors.primary }}/>
        </View>
        {useToll && amount('toll', 'บาท/เที่ยว', 'road')}
      </View>
    </SurfaceCard>
    <SurfaceCard>
      {estimate && oneWay && returnTrip ? <>
        <View style={{ backgroundColor: colors.primary + '14', borderRadius: 14, gap: 6, padding: 12 }}>
          <AppText size="card">ประมาณค่าใช้จ่าย · {estimate.distance} กม.</AppText>
          <View style={spread}>
            <View style={{ flex: 1 }}>
              <AppText>ค่าน้ำมัน</AppText>
              <AppText size="label" muted>{estimate.distance} ÷ {inputs.efficiency} × {inputs.price} · {estimate.litres.toFixed(2)} ลิตร</AppText>
            </View>
            <AppText>{money(estimate.fuel)}</AppText>
          </View>
          <View style={spread}><AppText>ค่าทางด่วน</AppText><AppText>{money(estimate.toll)}</AppText></View>
          {!!(estimate.parking + estimate.other) && <View style={spread}>
            <AppText>ค่าจอดรถและอื่น ๆ</AppText><AppText>{money(estimate.parking + estimate.other)}</AppText>
          </View>}
          <Pressable onPress={() => setRound(false)} accessibilityState={{ selected: !round }}
            style={{ ...spread, borderTopWidth: 1, borderColor: colors.border, minHeight: 48 }}>
            <AppText size="card">{!round && '✓ '}รวมต่อเที่ยว</AppText>
            <AppText size="heading" accent>{money(oneWay.total)}</AppText>
          </Pressable>
        </View>
        <Pressable onPress={() => setRound(true)} accessibilityState={{ selected: round }}
          style={{ ...spread, minHeight: 48, paddingHorizontal: 10, borderRadius: 14, backgroundColor: colors.success + '20' }}>
          <AppText size="card">{round && '✓ '}รวมไป–กลับ (2 เที่ยว)</AppText>
          <Text style={{ fontSize: 21, fontWeight: '700', color: colors.successText }}>
            {money(returnTrip.total)}
          </Text>
        </Pressable>
      </> : <AppText>กรอกตัวเลขไม่เกิน 2 ตำแหน่ง อัตราใช้และราคาน้ำมันต้องมากกว่า 0 ค่าใช้จ่ายอื่นต้องไม่ติดลบ</AppText>}
    </SurfaceCard>
    <SurfaceCard>
      <Filters labels={['เที่ยวเดียว', 'ไป–กลับ']} current={round ? 1 : 0} select={i => setRound(!!i)}/>
      <View style={row}>
        {amount('parking', 'ค่าจอดรถ (฿)', 'drive')}
        {amount('other', 'อื่น ๆ (฿)', 'bag')}
      </View>
    </SurfaceCard>
    <GlassButton label="คืนค่าเริ่มต้น" icon="fuel" onPress={() => {
      setInputs(costInputs(car, route));
      setUseToll(route.toll > 0);
      setRound(false);
    }}/>
    <SurfaceCard>
      <AppText size="card">เปรียบเทียบเส้นทาง · {round ? 'ไป–กลับ' : 'เที่ยวเดียว'}</AppText>
      <AppText size="label" muted>ใช้ค่าทางด่วนจำลองของแต่ละเส้นทาง ค่าจอดและอื่น ๆ คิดครั้งเดียว</AppText>
      {options.map((option, i) => {
        const cost = estimateCost(option, { ...values, toll: i === index ? values.toll : String(option.toll) }, round);
        return <View key={option.name} style={{ ...spread, minHeight: 48 }}>
          <AppText accent={i === index}>{i === index ? '✓ ' : ''}{option.name} · {option.distance} กม.</AppText>
          <AppText accent={i === index}>{cost ? money(cost.total) : '–'}</AppText>
        </View>;
      })}
    </SurfaceCard>
  </PrepPage>;
}

export function RouteLearning({ open }: { open: (screen: 'learning' | 'points' | 'junction' | 'rehearsal', index?: number) => void }) {
  const { colors } = useAppTheme();
  const { key, preparation, rehearsal, labels, index } = usePlan();
  const { points, lessons } = preparation;
  const progress = learningProgress(key, preparation, rehearsal);
  const { familiarity, preparation: status } = progress;
  const session = rehearse(preparation, paths[index]!, labels.origin, labels.destination);
  const junctions = points.filter(point => point.group === 1);
  const next = points.findIndex(point => !status.reviewed.includes(point.id));
  const nextJunction = points.findIndex(point => point.group === 1 && !status.reviewed.includes(point.id));
  const tasks = [
    { label: 'บทเรียนจากภาพ', done: progress.lessons, total: lessons.length, action: () => open('learning') },
    { label: 'จุดสำคัญ', done: progress.critical, total: points.length, action: () => open('points') },
    { label: 'ทางแยก', done: progress.junctions, total: junctions.length, action: () => open('junction', Math.max(0, nextJunction)) },
    { label: 'ซ้อมเส้นทาง', done: progress.rehearsalSteps, total: session.steps.length - 1, action: () => open('rehearsal') },
  ];
  return <PrepPage heading="ความก้าวหน้าการเรียนรู้" subtitle="ประวัติการขับและการเตรียมตัว">
    <RouteStrip/>
    <SurfaceCard>
      <AppText size="card">ความคุ้นเคยจากประวัติจำลอง</AppText>
      {familiarity ? <>
        <View style={row}>
          <Ring percent={familiarity.route.score} size={108}/>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText>{familiarity.route.direction === 'return' ? 'ขากลับ' : 'ขาไป'} · ขับแล้ว {familiarity.drives} ครั้ง</AppText>
            <AppText>ผ่านถนน {familiarity.visits} ครั้ง</AppText>
            <AppText>ระยะทาง {familiarity.distance.toFixed(1)} กม.</AppText>
            <AppText>รวม {Math.floor(familiarity.minutes / 60)} ชม. {familiarity.minutes % 60} นาที</AppText>
          </View>
        </View>
        <AppText>เคยผ่าน {familiarity.driven} ช่วง · ยังไม่เคยผ่าน {familiarity.unfamiliar} ช่วง</AppText>
        <AppText size="label" muted>ช่วงถนนในชุดข้อมูลจำลองตามทิศทาง</AppText>
        <AppText size="card">จำนวนเที่ยวรายสัปดาห์ · ธ.ค. 2569</AppText>
        <View style={{ ...row, alignItems: 'flex-end', height: 84 }}>
          {familiarity.weeklyDrives.map((count, i) => <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <AppText>{count}</AppText>
            <View style={{ backgroundColor: colors.familiar, borderRadius: 8, width: '85%',
              height: 52 * count / Math.max(1, ...familiarity.weeklyDrives) }}/>
            <AppText size="label">สัปดาห์ {i + 1}</AppText>
          </View>)}
        </View>
      </> : <AppText muted>ยังไม่มีข้อมูลประวัติที่ตรงกับเส้นทางนี้</AppText>}
    </SurfaceCard>
    <SurfaceCard>
      <View style={row}>
        <Ring percent={status.percent}/>
        <View style={{ flex: 1 }}>
          <AppText size="card">เตรียมตัวก่อนขับ</AppText>
          <AppText muted size="label">ทบทวนแล้ว {status.reviewed.length}/{status.total} รายการ</AppText>
          <AppText size="label" accent>ซ้อม {status.reviewed.includes('rehearsal') ? 'ครบแล้ว' : 'ยังไม่ครบ'}</AppText>
        </View>
      </View>
      <View style={{ ...row, flexWrap: 'wrap' }}>
        {tasks.map(task => <Pressable key={task.label} onPress={task.action} style={{ ...spread, width: '48%', minHeight: 48 }}>
          <AppText>{task.label}</AppText>
          <AppText accent>{task.done}/{task.total} {task.done === task.total ? '✓' : '›'}</AppText>
        </Pressable>)}
      </View>
    </SurfaceCard>
    <View style={{ ...row, backgroundColor: colors.primary + '16', borderRadius: 16, padding: 12 }}>
      <Icon name="road" color={colors.accentText}/>
      <View style={{ flex: 1 }}>
        <AppText size="card">แนะนำให้ทบทวน</AppText>
        <AppText>{next >= 0 ? points[next]!.category : tasks.find(task => task.done < task.total)?.label ?? 'ครบทุกหัวข้อแล้ว'}</AppText>
      </View>
    </View>
  </PrepPage>;
}
