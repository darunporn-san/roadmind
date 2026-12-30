import { useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import { GlassButton } from '../components/Controls';
import { GlassSurface } from '../components/GlassSurface';
import { Icon } from '../components/Icon';
import { AppText, row, spread } from '../components/PreviewParts';
import { month } from '../coreFixtures';
import { useAppTheme, useThemePreference } from '../theme/useAppTheme';
import { Badge, SettingRow, SettingsPage } from './Parts';
import { themes, useSettings } from './state';
import { parseVehicle, type Vehicle } from './vehicle';

const fields = [
  ['name', 'ชื่อรถ'], ['model', 'รุ่นรถ'], ['year', 'ปีรถ (ค.ศ.)'], ['fuel', 'ชนิดเชื้อเพลิง'],
  ['kmPerLitre', 'กม./ลิตร'], ['bahtPerLitre', 'บาท/ลิตร'],
] as const;

function VehicleEditor({ close }: { close: () => void }) {
  const { settings: { vehicle }, update } = useSettings();
  const { colors } = useAppTheme();
  const [draft, setDraft] = useState({
    ...vehicle, year: String(vehicle.year), kmPerLitre: String(vehicle.kmPerLitre),
    bahtPerLitre: String(vehicle.bahtPerLitre),
  });
  const valid = parseVehicle(draft);
  return <>
    <GlassSurface style={{ padding: 12 }}>
      {fields.map(([key, label]) => <View key={key} style={{ ...spread, minHeight: 62, borderBottomWidth: 1, borderColor: colors.border }}>
        <AppText>{label}</AppText>
        <TextInput accessibilityLabel={label} value={draft[key]} selectTextOnFocus
          keyboardType={key === 'year' ? 'number-pad' : key === 'kmPerLitre' || key === 'bahtPerLitre' ? 'decimal-pad' : 'default'}
          maxLength={key === 'year' ? 4 : 32}
          onChangeText={text => setDraft(current => ({ ...current, [key]: text }))}
          style={{ flex: 1, textAlign: 'right', fontSize: 16, color: colors.accentText, minHeight: 48 }} />
      </View>)}
    </GlassSurface>
    {!valid && <AppText muted>กรอกให้ครบ ใช้ปี ค.ศ. 1886–9999 และตัวเลขมากกว่า 0 ถึง 999 ทศนิยมไม่เกิน 2 ตำแหน่ง</AppText>}
    <GlassButton label="บันทึก" onPress={valid ? () => { update('vehicle', valid); close(); } : undefined} />
    <Pressable onPress={close} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
      <AppText accent>ยกเลิก</AppText>
    </Pressable>
  </>;
}

function VehicleCard({ car, edit }: { car: Vehicle; edit: () => void }) {
  const { colors } = useAppTheme();
  return <>
    <Image source={require('../planning/camry.png')} resizeMode="contain"
      style={{ height: 140, width: '85%', alignSelf: 'center' }} />
    <View style={{ ...spread, paddingHorizontal: 8 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', color: colors.text, fontSize: 25 }}>{car.name}</Text>
        <AppText muted>ปี {car.year} · {car.model} · {car.fuel}</AppText>
      </View>
      <Pressable accessibilityLabel="แก้ไขรถยนต์" onPress={edit}
        style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface,
          alignItems: 'center', justifyContent: 'center', elevation: 3 }}>
        <AppText size="heading">✎</AppText>
      </Pressable>
    </View>
    <GlassSurface style={{ ...row, paddingVertical: 18, marginVertical: 10 }}>
      {([['fuel', car.kmPerLitre, 'กม./ลิตร'], ['wallet', '฿' + car.bahtPerLitre.toFixed(2), 'บาท/ลิตร'],
        ['drive', '≈ ' + Math.round(car.kmPerLitre * 35), 'กม./ถัง']] as const).map(([icon, value, unit], index) =>
        <View key={unit} style={{ flex: 1, alignItems: 'center', borderLeftWidth: index ? 1 : 0, borderColor: colors.border }}>
          <Icon name={icon} />
          <AppText size="heading">{value}</AppText>
          <AppText size="label">{unit}</AppText>
        </View>)}
    </GlassSurface>
    <GlassSurface style={{ padding: 8 }}>
      <SettingRow icon="drive" title="ข้อมูลพื้นฐาน" detail="ชื่อรถ รุ่นรถ ปี ชนิดเชื้อเพลิง" onPress={edit} />
      <SettingRow icon="fuel" title="การใช้เชื้อเพลิง" detail="อัตราสิ้นเปลือง ราคาน้ำมัน" onPress={edit} />
      <SettingRow icon="gear" title="การบำรุงรักษา" detail="ยังไม่เปิดใช้งาน" />
      <SettingRow icon="calendar" title="เอกสารรถ" detail="ยังไม่เปิดใช้งาน" last />
    </GlassSurface>
    <AppText muted size="label">ข้อมูลจำลอง · ถัง 35 ลิตร · บันทึกเฉพาะรอบนี้</AppText>
  </>;
}

export function VehicleSettings() {
  const { settings } = useSettings();
  const [editing, setEditing] = useState(false);
  return <SettingsPage title="ข้อมูลรถยนต์">
    {editing ? <VehicleEditor close={() => setEditing(false)} />
      : <VehicleCard car={settings.vehicle} edit={() => setEditing(true)} />}
  </SettingsPage>;
}

function Choice({ title, values, value, unit, select }: {
  title: string; values: number[]; value: number; unit: string; select: (value: number) => void;
}) {
  const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState(false);
  return <View style={{ marginLeft: 44 }}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
      style={{ ...spread, borderWidth: 1, borderColor: colors.border, borderRadius: 16, minHeight: 50, paddingHorizontal: 12 }}>
      <AppText>{title}</AppText>
      <AppText accent>{value}{unit} ﹀</AppText>
    </Pressable>
    {expanded && <View style={row}>
      {values.map(option => <Pressable key={option} onPress={() => { select(option); setExpanded(false); }}
        style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
        <AppText accent={option === value}>{option}</AppText>
      </Pressable>)}
    </View>}
  </View>;
}

export function Automation() {
  const { settings, update } = useSettings();
  return <SettingsPage title="ระบบอัตโนมัติ">
    <Badge icon="drive" />
    <View style={{ alignItems: 'center', marginBottom: 8 }}>
      <AppText muted>จำลองเท่านั้น · ยังไม่มี Bluetooth หรือการติดตามจริง</AppText>
    </View>
    <GlassSurface style={{ padding: 14, marginVertical: 4 }}>
      <SettingRow icon="layers" title="เริ่มบันทึกอัตโนมัติ" detail="เมื่อเชื่อมต่อ Bluetooth รถยนต์"
        value={settings.start} onToggle={value => update('start', value)} last />
    </GlassSurface>
    <GlassSurface style={{ padding: 14, marginVertical: 4 }}>
      <SettingRow icon="pin" title="หยุดบันทึกอัตโนมัติ" detail="เมื่อ Bluetooth รถยนต์ตัดการเชื่อมต่อ"
        value={settings.stop} onToggle={value => update('stop', value)} last />
    </GlassSurface>
    <GlassSurface style={{ padding: 14, marginVertical: 4 }}>
      <SettingRow icon="calendar" title="ตรวจจับการเดินทางอัตโนมัติ" value={settings.detection}
        onToggle={value => update('detection', value)} last />
      <Choice title="เวลาขั้นต่ำต่อเที่ยว" values={[1, 5, 10, 15]} value={settings.minutes} unit=" นาที"
        select={value => update('minutes', value)} />
    </GlassSurface>
    <AppText size="card">เงื่อนไขเพิ่มเติม</AppText>
    <GlassSurface style={{ padding: 14, marginVertical: 4 }}>
      <SettingRow icon="clock" title="ติดตามเบื้องหลัง" detail="จำลองการตั้งค่าเท่านั้น"
        value={settings.background} onToggle={value => update('background', value)} last />
    </GlassSurface>
  </SettingsPage>;
}

export function VoiceSettings() {
  const { settings, update } = useSettings();
  const alerts = [
    ['trip', 'arrow', 'การเริ่มและจบการเดินทาง'],
    ['reroute', 'routes', 'การเปลี่ยนเส้นทางแนะนำ'],
    ['speeding', 'clock', 'แจ้งเมื่อใช้ความเร็วสูง'],
    ['unfamiliar', 'road', 'แจ้งเตือนเส้นทางที่ไม่คุ้นเคย'],
  ] as const;
  return <SettingsPage title="การแจ้งเตือนด้วยเสียง">
    <Badge icon="sound" waves />
    <View style={{ alignItems: 'center', marginBottom: 6 }}>
      <AppText muted>จำลองการแจ้งเตือนระหว่างขับรถ · ไม่มีเสียงจริง</AppText>
    </View>
    <GlassSurface style={{ padding: 8 }}>
      <SettingRow icon="sound" title="เปิดการแจ้งเตือนด้วยเสียง" value={settings.voice}
        onToggle={value => update('voice', value)} />
      <SettingRow icon="layers" title="ภาษาเสียง" detail="ภาษาไทย" last />
      <Choice title="ความเร็วเสียง" values={[0.75, 1, 1.25, 1.5]} value={settings.speed} unit="×"
        select={value => update('speed', value)} />
    </GlassSurface>
    <AppText size="card">รายการแจ้งเตือน</AppText>
    <GlassSurface style={{ padding: 8 }}>
      {alerts.map(([key, icon, title], index) => <SettingRow key={key} icon={icon} title={title}
        detail={key === 'speeding' ? 'เกิน 120 กม./ชม.' : undefined} value={settings[key]}
        onToggle={value => update(key, value)} last={index === alerts.length - 1} />)}
    </GlassSurface>
    <Pressable accessibilityRole="button" onPress={() => Alert.alert('ทดสอบเสียง · จำลอง',
      'ภาษาไทย · ' + settings.speed + '×\n“เริ่มการเดินทางแล้ว”\nแสดงข้อความเท่านั้น')}
      style={{ marginTop: 10 }}>
      <GlassSurface style={{ ...row, justifyContent: 'center', minHeight: 54 }}>
        <AppText size="card" accent>▶  ทดสอบเสียง</AppText>
      </GlassSurface>
    </Pressable>
  </SettingsPage>;
}

export function Appearance() {
  const { mode, setMode } = useThemePreference();
  const { colors, glass, dark } = useAppTheme();
  const opacity = dark ? glass.glassDark : glass.glassLight;
  return <SettingsPage title="ธีมและการแสดงผล">
    <View style={{ ...row, justifyContent: 'center', height: 148, gap: 0 }}>
      {[false, true].map(dark => <View key={String(dark)} style={{
        backgroundColor: dark ? colors.drivingPanel : colors.drivingText, width: '36%', height: 118,
        borderRadius: 18, elevation: 4, alignItems: 'center', justifyContent: 'center',
        transform: [{ skewX: '-12deg' }], marginTop: dark ? 16 : 0,
      }}>
        <Text style={{ fontSize: 42, color: dark ? colors.drivingText : colors.warning }}>{dark ? '☾' : '☀'}</Text>
      </View>)}
      <View style={{ position: 'absolute', width: '22%', height: 94, bottom: 0, borderRadius: 16,
        transform: [{ skewX: '-12deg' }], backgroundColor: colors.primary + '55' }} />
    </View>
    <GlassSurface style={{ padding: 14, gap: 12, marginBottom: 12 }}>
      <AppText size="card">ธีม (Theme)</AppText>
      <View style={row}>
        {themes.map(([value, , label, icon]) => <Pressable key={value} accessibilityRole="radio"
          accessibilityState={{ selected: mode === value }} onPress={() => setMode(value)} style={{ flex: 1 }}>
          <GlassSurface style={{ alignItems: 'center', justifyContent: 'center', height: 94, borderWidth: 2,
            borderColor: mode === value ? colors.primary : colors.border }}>
            {icon === 'layers' ? <Icon name="layers" color={mode === value ? colors.accentText : colors.text} />
              : <Text style={{ fontSize: 28, color: mode === value ? colors.accentText : colors.text }}>{icon}</Text>}
            <AppText accent={mode === value}>{label}</AppText>
            {mode === value && <View style={{ position: 'absolute', right: 5, top: 4 }}>
              <AppText accent>✓</AppText>
            </View>}
          </GlassSurface>
        </Pressable>)}
      </View>
    </GlassSurface>
    <GlassSurface style={{ padding: 8 }}>
      <SettingRow icon="profile" title="มาตราตัวอักษร" detail="ตามระบบ" />
      <SettingRow icon="layers" title="ความโปร่งใส (Glass)" detail={`ค่าพื้นผิวเริ่มต้น ${Math.round(opacity * 100)}%`} last />
    </GlassSurface>
    <AppText size="card">แผนที่</AppText>
    <GlassSurface style={{ padding: 8 }}>
      <SettingRow icon="road" title="รูปแบบแผนที่" detail="มาตรฐาน · จำลอง" />
      <SettingRow icon="routes" title="แสดงระดับความคุ้นเคยของถนน" detail="เปิดในแผนที่ตัวอย่าง" last />
    </GlassSurface>
  </SettingsPage>;
}

function simulate(action: string, destructive = false) {
  const message = 'จำลองเท่านั้น · ไม่มีการเปลี่ยนแปลงไฟล์หรือข้อมูลจริง';
  Alert.alert(action, destructive ? 'ยืนยัน' + action + 'ในแบบจำลอง?\n' + message : message, [
    { text: 'ยกเลิก', style: 'cancel' },
    { text: 'ยืนยันการจำลอง', style: destructive ? 'destructive' : 'default',
      onPress: () => Alert.alert(action + ' · จำลองสำเร็จ', message) },
  ]);
}

export function PrivacyBackup() {
  const { settings, update } = useSettings();
  return <SettingsPage title="ความเป็นส่วนตัวและข้อมูล">
    <Badge icon="shield" />
    <View style={{ alignItems: 'center', marginBottom: 8 }}>
      <AppText size="card">ข้อมูลของคุณอยู่ในเครื่องเท่านั้น</AppText>
      <AppText muted>ตัวอย่าง {month.trips.length} เที่ยว · {month.distance} กม. · ข้อมูลจำลอง</AppText>
    </View>
    <AppText size="card">จัดการข้อมูล</AppText>
    <GlassSurface style={{ padding: 8 }}>
      <SettingRow icon="calendar" title="เตือนให้สำรองข้อมูล" detail="จำลองการตั้งค่า"
        value={settings.backup} onToggle={value => update('backup', value)} />
      <SettingRow icon="arrow" title="สำรองข้อมูล (Export)" detail="จำลองการส่งออกไฟล์" onPress={() => simulate('ส่งออกข้อมูล')} />
      <SettingRow icon="history" title="กู้คืนข้อมูล (Import)" detail="จำลองการนำเข้าไฟล์" onPress={() => simulate('นำเข้าข้อมูล')} />
      <SettingRow icon="error" title="ลบประวัติการเดินทาง" danger onPress={() => simulate('ลบประวัติการเดินทาง', true)} />
      <SettingRow icon="error" title="รีเซ็ตข้อมูลแอป" detail="การเดินทางและการตั้งค่าทั้งหมด" danger
        onPress={() => simulate('รีเซ็ตข้อมูลแอป', true)} last />
    </GlassSurface>
    <AppText size="card">ความเป็นส่วนตัว</AppText>
    <GlassSurface style={{ padding: 8 }}>
      <SettingRow icon="pin" title="สิทธิ์ตำแหน่งที่ตั้ง" detail="ไม่มีการขอสิทธิ์ในหน้าตัวอย่าง" />
      <SettingRow icon="shield" title="การเก็บข้อมูลการใช้งาน" detail="ปิด · ไม่มีการส่งข้อมูลออกจากเครื่อง" last />
    </GlassSurface>
  </SettingsPage>;
}
