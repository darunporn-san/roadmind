import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { GlassSurface } from '../components/GlassSurface';
import { Icon } from '../components/Icon';
import { AppText, row, spread, SurfaceCard } from '../components/PreviewParts';
import { Slider } from '../history/Playback';
import { clock } from '../history/records';
import { MapLabel, MockMap } from '../intelligence/Parts';
import { title, usePlan } from '../planning/state';
import { paths } from '../planning/Visuals';
import { useAppTheme } from '../theme/useAppTheme';
import { PrepPage } from './Arrival';
import { Badge, Scene } from './Parts';
import { advance, markerAt, playedSteps, rehearse } from './rehearsalModel';

const center = { alignItems: 'center', justifyContent: 'center' } as const;
const speeds = [1, 2, 4, 0.5];

export function Rehearsal() {
  const { colors } = useAppTheme();
  const { pair, labels, index, preparation, rehearsal, updateRehearsal } = usePlan();
  const session = rehearse(preparation, paths[index]!, labels.origin, labels.destination);
  const { steps, duration } = session;
  const time = rehearsal?.second ?? 0;
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(0);
  const focused = useIsFocused();
  const current = steps.filter(step => step.second <= time).length - 1;
  const step = steps[current]!;
  const next = steps[current + 1];

  useEffect(() => {
    if (!focused) setPlaying(false);
    if (!focused || !playing) return;
    const timer = setTimeout(() => {
      const result = advance(session, time, speeds[speed]!);
      updateRehearsal({
        second: result.second, completed: result.completed,
        playedSteps: playedSteps(session, time, result.second, rehearsal?.playedSteps),
      });
      if (result.paused) setPlaying(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [focused, playing, speed, time]);

  function seek(second: number) {
    setPlaying(false);
    updateRehearsal({ second, completed: false, playedSteps: rehearsal?.playedSteps });
  }
  function play() {
    if (time === duration) seek(0);
    setPlaying(!playing);
  }
  const previous = time > step.second ? step : steps[current - 1];
  return <PrepPage heading="ซ้อมเส้นทาง" subtitle="ศึกษาจุดสำคัญก่อนขับ">
    <GlassSurface variant="glassElevated" style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
      <View style={row}>
        <Icon name="routes" color={colors.primary}/>
        <View style={{ flex: 1 }}>
          <AppText size="card">{title(pair)}</AppText>
          <AppText muted size="label">{labels.origin} → {labels.destination} · {preparation.route.name}</AppText>
        </View>
        <View style={{ padding: 8, backgroundColor: colors.familiar + '24', borderRadius: 18 }}>
          <AppText size="label">{preparation.difficulty.label}</AppText>
          <AppText>{preparation.difficulty.score}/10</AppText>
        </View>
      </View>
    </GlassSurface>
    <MockMap height={145} paths={[{ color: colors.primary, points: [...session.geometry] }]} controls>
      {steps.map((item, i) => {
        const [x, y] = markerAt(session, item.second);
        if (item.second === time) return null;
        return <View key={item.title} style={{ position: 'absolute', left: x + '%', top: y + '%', marginLeft: -12, marginTop: -12 }}>
          <Badge number={i + 1} color={i === 3 ? colors.danger : i === current ? colors.warning : colors.primaryPressed}/>
        </View>;
      })}
      <View style={{ position: 'absolute', left: markerAt(session, time)[0] + '%', top: markerAt(session, time)[1] + '%',
        marginLeft: -17, marginTop: -17, borderWidth: 3, borderColor: colors.surface, backgroundColor: colors.primary,
        padding: 3, borderRadius: 20, elevation: 4 }}>
        <Icon name="arrow" color={colors.drivingText}/>
      </View>
      <MapLabel>จุดที่ {current + 1} · {Math.round(time / duration * 100)}%</MapLabel>
    </MockMap>
    <GlassSurface variant="glassElevated" style={{ paddingHorizontal: 12, paddingVertical: 5 }}>
      <View style={row}>
        <AppText size="label">{clock(time)}</AppText>
        <View style={{ flex: 1 }}>
          <Slider label="เวลาซ้อมเส้นทาง" value={time} max={duration} onChange={seek}/>
        </View>
        <AppText size="label">{clock(duration)}</AppText>
      </View>
      <View style={spread}>
        <Pressable style={{ ...center, height: 48, width: 50 }} onPress={() => setSpeed((speed + 1) % speeds.length)}>
          <AppText accent>{speeds[speed]}x</AppText>
        </Pressable>
        <Pressable style={{ ...center, height: 48, width: 48 }} disabled={!previous} onPress={() => seek(previous!.second)}>
          <AppText muted={!previous}>‹ ก่อน</AppText>
        </Pressable>
        <Pressable accessibilityLabel={playing ? 'หยุดชั่วคราว' : 'เล่น'} onPress={play}
          style={{ ...center, width: 50, height: 50, backgroundColor: colors.primaryPressed, borderRadius: 30 }}>
          {playing ? <Icon name="pause" color={colors.drivingText}/> :
            <Text style={{ color: colors.drivingText, fontSize: 24 }}>▶</Text>}
        </Pressable>
        <Pressable style={{ ...center, height: 48, width: 52 }} disabled={!next} onPress={() => seek(next!.second)}>
          <AppText muted={!next}>ถัดไป ›</AppText>
        </Pressable>
        <Pressable style={{ ...center, height: 48, width: 48 }} onPress={() => seek(0)}>
          <AppText accent>เริ่มใหม่</AppText>
        </Pressable>
      </View>
    </GlassSurface>
    <SurfaceCard>
      <View style={row}>
        <View style={{ width: '34%' }}><Scene asset={step.asset} height={82}/></View>
        <View style={{ flex: 1 }}>
          <AppText size="card">จุดที่ {current + 1} · {step.title}</AppText>
          <AppText size="label">{step.road} · {step.note}</AppText>
          <AppText size="label" accent>{next ? 'ถัดไป ' + next.title : rehearsal?.completed ? 'ซ้อมครบแล้ว' : 'ปลายทาง'}</AppText>
        </View>
      </View>
    </SurfaceCard>
    <AppText size="card">ลำดับการเดินทาง ({steps.length} จุด)</AppText>
    <View style={{ ...row, alignItems: 'stretch', gap: 4 }}>
      {steps.map((item, i) => <Pressable key={item.title} style={{ flex: 1 }} onPress={() => seek(item.second)}>
        <GlassSurface variant="glassElevated" style={{
          ...center, flex: 1, padding: 4, gap: 3, borderWidth: 1,
          borderColor: current === i ? colors.primary : colors.border,
          backgroundColor: current === i ? colors.surfaceSecondary : colors.surface,
        }}>
          <Badge number={i + 1} color={i < current ? colors.familiar : colors.primaryPressed}/>
          <AppText size="label">{item.title.replace('ทางขึ้นทางด่วน', 'ทางด่วน')}</AppText>
          <AppText size="label" muted>{item.distance} กม.</AppText>
        </GlassSurface>
      </Pressable>)}
    </View>
    <Pressable onPress={() => Alert.alert('ทิปการซ้อมเส้นทาง', 'ซ้อมขณะจอดรถ เลื่อนเวลาเพื่อทบทวนจุดสำคัญ กดเล่นต่อเมื่อพร้อม')}>
      <GlassSurface variant="glassElevated" style={{ ...row, padding: 8, backgroundColor: colors.surfaceSecondary }}>
        <Icon name="road" color={colors.primary}/>
        <View style={{ flex: 1 }}>
          <AppText size="card">ทิปการซ้อมเส้นทาง</AppText>
          <AppText size="label">หยุดอัตโนมัติที่แต่ละจุด · กดเล่นเพื่อไปต่อ</AppText>
        </View>
        <AppText>›</AppText>
      </GlassSurface>
    </Pressable>
    <View style={{ height: 100 }}/>
  </PrepPage>;
}
