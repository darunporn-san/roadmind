import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AppState, Linking, Modal, Platform, View } from 'react-native';
import { useRouter } from 'expo-router';
import { TripSession } from '@/core/tracking/session';
import { openRecovery } from '@/core/tracking/sqlite';
import { GlassButton } from '../components/Controls';
import { AppText, SurfaceCard } from '../components/PreviewParts';
import { useAppTheme } from '../theme/useAppTheme';

type Status = 'running' | 'paused' | 'stopped';
// The active preview represents the existing mall sample, independent of the plan.
export const activeTripId = 2;
function usePreview() {
  const [state, setState] = useState<Status>('running');
  const running = state === 'running';
  return {
    state, running, speed: running ? 62 : 0, duration: state === 'stopped' ? '—' : '24:16',
    distance: state === 'stopped' ? '—' : '12.4 กม.',
    action: running ? 'หยุดชั่วคราว' : state === 'paused' ? 'ขับต่อ' : 'เริ่มขับรถ',
    toggle: () => setState(running ? 'paused' : 'running'),
    stop: () => {
      setState('stopped');
      return { pathname: '/trip-summary', params: { id: activeTripId } } as const;
    },
  };
}

const notices = {
  denied: 'ไม่ได้รับสิทธิ์ตำแหน่ง กดเริ่มขับรถเพื่อขอสิทธิ์อีกครั้ง',
  blocked: 'เปิดสิทธิ์ตำแหน่งในการตั้งค่าแอป',
  disabled: 'เปิดบริการตำแหน่งในระบบก่อนเริ่มขับรถ',
  signal: 'สัญญาณ GPS ขาดหาย',
  storage: 'จัดการข้อมูลการเดินทางไม่สำเร็จ',
  background: 'แอปออกจากหน้าจอ',
};

function useTripControls() {
  const preview = usePreview();
  const router = useRouter();
  const [revision, refresh] = useState(0);
  const [session] = useState(() => new TripSession(() => refresh(n => n + 1)));
  const [dismissed, dismiss] = useState(-1);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    session.initialize(openRecovery);
    const listener = AppState.addEventListener('change', state => {
      session.setForeground(state === 'active');
    });
    return () => {
      listener.remove();
      session.interrupt();
    };
  }, [session]);
  const view = session.view;
  const seconds = Math.floor(view.elapsedMs / 1000);
  const duration = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  const distance = (view.meters / 1000).toFixed(3) + ' กม.';
  const start = async () => {
    if (Platform.OS !== 'android') return router.navigate('/drive');
    await session.start();
    if (session.view.running) router.navigate('/drive');
  };
  const controls = view.active ? {
    state: view.running ? 'running' : 'paused',
    running: view.running, duration, distance, speed: view.speed,
    action: view.running ? 'หยุดชั่วคราว' : 'ขับต่อ',
    toggle: () => view.running ? session.interrupt() : void session.start(),
    stop: () => session.end(true) ? { pathname: '/trip-summary', params: { id: 'gps' } } as const : undefined,
  } : preview;
  return {
    ...controls, start, view, live: view.active, durationLive: duration, distanceLive: distance,
    status: view.approximate ? 'GPS · ตำแหน่งโดยประมาณ' : 'GPS · ขณะใช้งานแอป',
    cancel: () => session.end(false),
    alert: dismissed !== revision && (!!view.issue || (view.active && !view.running && !view.paused)),
    close: () => dismiss(revision),
  };
}

const TripContext = createContext<ReturnType<typeof useTripControls> | null>(null);
export function TripProvider({ children }: PropsWithChildren) {
  const controls = useTripControls();
  const { view } = controls;
  const { colors, spacing } = useAppTheme();
  return <TripContext.Provider value={controls}>
    {children}
    {controls.alert && <Modal transparent onRequestClose={controls.close}>
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing[4], backgroundColor: colors.surface }}>
        <SurfaceCard>
          {view.active && <>
            <AppText size="heading">การเดินทางขัดจังหวะ</AppText>
            <AppText>{controls.distanceLive} · {controls.durationLive}</AppText>
          </>}
          {view.issue && <AppText>{notices[view.issue]}</AppText>}
          {view.active && <GlassButton label="ขับต่อ" onPress={controls.start} />}
          {view.active && <GlassButton label="ทิ้งการเดินทาง" onPress={controls.cancel} />}
          {(view.issue === 'blocked' || view.issue === 'disabled') &&
            <GlassButton label="เปิดการตั้งค่า" onPress={() => view.issue === 'disabled' ?
              Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS') : Linking.openSettings()} />}
          <GlassButton label="ปิด" onPress={controls.close} />
        </SurfaceCard>
      </View>
    </Modal>}
  </TripContext.Provider>;
}

export function useTrip() {
  const trip = useContext(TripContext);
  if (!trip) throw new Error('TripProvider is required');
  return trip;
}
