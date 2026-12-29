import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { GlassButton } from '../components/Controls';
import { AppText, SurfaceCard, spread } from '../components/PreviewParts';
import { Page } from '../intelligence/Parts';
import { useAppTheme } from '../theme/useAppTheme';
import { clock, replayAt } from './records';
import { RouteMap, TripMetrics, useRecord } from './TripScreens';

export function Slider({ label, value, max, onChange }: {
  label: string; value: number; max: number; onChange: (value: number) => void;
}) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(1);
  const seek = (x: number) => onChange(Math.round(Math.min(1, Math.max(0, x / width)) * max));
  return <View accessible accessibilityRole="adjustable" accessibilityLabel={label}
    accessibilityValue={{ min: 0, max, now: Math.round(value) }}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={event => onChange(Math.max(0, Math.min(max, value + (event.nativeEvent.actionName === 'increment' ? 1 : -1))))}
    onLayout={event => setWidth(event.nativeEvent.layout.width)}
    onStartShouldSetResponder={() => true}
    onResponderGrant={event => seek(event.nativeEvent.locationX)}
    onResponderMove={event => seek(event.nativeEvent.locationX)}
    style={{ height: 34, justifyContent: 'center' }}>
    <View pointerEvents="none" style={{ height: 8, borderRadius: 8, backgroundColor: colors.surfaceSecondary }}>
      <View style={{ height: 8, borderRadius: 8, width: value / max * 100 + '%', backgroundColor: colors.primary }} />
      <View style={{ position: 'absolute', left: value / max * 100 + '%', marginLeft: -10, top: -6,
        width: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.surface }} />
    </View>
  </View>;
}

export function TripReplay() {
  const data = useRecord();
  const { seconds, record, route } = data;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const { colors } = useAppTheme();
  const position = replayAt(record, time);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime(previous => Math.min(seconds, previous + rate / 10)), 100);
    return () => clearInterval(timer);
  }, [playing, rate, seconds]);
  useEffect(() => { if (time >= seconds) setPlaying(false); }, [time, seconds]);
  return <Page title="เล่นเส้นทางย้อนหลัง" active="history">
    <RouteMap points={route.geometry} marker={position.marker} heading={position.heading} height={350}>
      <View style={{ position: 'absolute', right: 10, bottom: 16, backgroundColor: colors.surface, borderRadius: 22 }}>
        {[2, 1, 0.5].map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: rate === value }}
          onPress={() => setRate(value)} style={{ padding: 12 }}>
          <AppText accent={rate === value}>{value}x</AppText>
        </Pressable>)}
      </View>
    </RouteMap>
    <SurfaceCard>
      <View style={spread}><AppText>{position.speed} กม./ชม.</AppText><AppText>ทิศทาง {position.heading}°</AppText></View>
      <Slider label="เวลาเล่นย้อนหลัง" value={time} max={seconds} onChange={setTime} />
      <View style={spread}><AppText>{clock(time)}</AppText><AppText>{clock(seconds)}</AppText></View>
      <View style={spread}>
        <Pressable accessibilityRole="button" onPress={() => setTime(Math.max(0, time - 15))}><AppText>−15 วินาที</AppText></Pressable>
        <GlassButton label={playing ? 'หยุดชั่วคราว' : 'เล่น'} icon={playing ? 'pause' : 'arrow'}
          onPress={() => { if (time >= seconds) setTime(0); setPlaying(!playing); }} />
        <Pressable accessibilityRole="button" onPress={() => setTime(Math.min(seconds, time + 15))}><AppText>+15 วินาที</AppText></Pressable>
      </View>
      <Pressable accessibilityRole="button" onPress={() => { setTime(0); setPlaying(false); }} style={{ alignItems: 'center', padding: 8 }}>
        <AppText accent>รีเซ็ต</AppText>
      </Pressable>
      <TripMetrics data={data} />
    </SurfaceCard>
  </Page>;
}
