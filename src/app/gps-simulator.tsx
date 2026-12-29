import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { GlassButton } from '@/shared/components/Controls';
import { Filters } from '@/shared/components/DesignPreview';
import { AppText, SurfaceCard, row, spread } from '@/shared/components/PreviewParts';
import { Page } from '@/shared/intelligence/Parts';
import { Slider } from '@/shared/history/Playback';
import { recordFor, replayAt } from '@/shared/history/records';
import { RouteMap } from '@/shared/history/TripScreens';

export default function Simulator() {
  const [scenario, setScenario] = useState(0);
  const [state, setState] = useState<'idle' | 'running' | 'paused' | 'stopped'>('idle');
  const [speed, setSpeed] = useState(60);
  const [heading, setHeading] = useState(45);
  const [progress, setProgress] = useState(35);
  if (!__DEV__) return <Redirect href="/history" />;
  const data = recordFor(scenario);
  const { marker } = replayAt(data.record, data.seconds * progress / 100);
  const running = state === 'running';
  const status = { idle: 'พร้อม', running: 'กำลังจำลอง', paused: 'หยุดชั่วคราว', stopped: 'สิ้นสุด' };
  const reset = () => { setState('idle'); setProgress(0); setHeading(45); setSpeed(60); };
  return <Page title="GPS Simulator" subtitle="โหมดพัฒนา" active="history">
    <RouteMap height={174} points={data.route.geometry} marker={marker} heading={heading} />
    <Filters labels={['ไปทำงาน', 'กลับบ้าน', 'ไปห้าง']} active={scenario} onChange={value => { setScenario(value); reset(); }} />
    <SurfaceCard>
      <View style={spread}><AppText size="card">{status[state]}</AppText><AppText>ความแม่นยำ ±{data.record.samples[0]!.accuracyMeters} ม.</AppText></View>
      <AppText muted>จำลองการเดินทาง · ไม่มีการใช้ GPS จริง</AppText>
      <View style={spread}><AppText>ความเร็วจำลอง</AppText><AppText>{speed} กม./ชม.</AppText></View>
      <Slider label="ความเร็วจำลอง" value={speed} max={120} onChange={setSpeed} />
      <View style={spread}><AppText>ทิศทาง</AppText><AppText>{heading}°</AppText></View>
      <Slider label="ทิศทาง" value={heading} max={359} onChange={setHeading} />
      <View style={spread}><AppText>ความคืบหน้าเส้นทาง</AppText><AppText>{progress}%</AppText></View>
      <Slider label="ความคืบหน้า" value={progress} max={100} onChange={setProgress} />
    </SurfaceCard>
    <GlassButton label={running ? 'หยุดชั่วคราว' : state === 'paused' ? 'ดำเนินต่อ' : 'เริ่มจำลองการเดินทาง'}
      onPress={() => setState(running ? 'paused' : 'running')} />
    <View style={row}>
      <View style={{ flex: 1 }}><GlassButton label="หยุด" onPress={running || state === 'paused' ? () => setState('stopped') : undefined} /></View>
      <View style={{ flex: 1 }}><GlassButton label="รีเซ็ต" onPress={reset} /></View>
    </View>
  </Page>;
}
