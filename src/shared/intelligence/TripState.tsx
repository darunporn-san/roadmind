import { createContext, useContext, useState, type PropsWithChildren } from 'react';

type Status = 'running' | 'paused' | 'stopped';
function useTripControls() {
  const [state, setState] = useState<Status>('running');
  const running = state === 'running';
  return {
    state, running, speed: running ? 62 : 0, duration: state === 'stopped' ? '—' : '24:16',
    distance: state === 'stopped' ? '—' : '12.4 กม.',
    action: running ? 'หยุดชั่วคราว' : state === 'paused' ? 'ขับต่อ' : 'เริ่มขับรถ',
    toggle: () => setState(running ? 'paused' : 'running'),
    stop: () => setState('stopped'),
  };
}

const TripContext = createContext<ReturnType<typeof useTripControls> | null>(null);
export function TripProvider({ children }: PropsWithChildren) {
  const controls = useTripControls();
  return <TripContext.Provider value={controls}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const trip = useContext(TripContext);
  if (!trip) throw new Error('TripProvider is required');
  return trip;
}
