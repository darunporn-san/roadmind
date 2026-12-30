import type { DeparturePlan } from '../preparation/estimates';
import { useSettings } from '../settings/state';
import { preparationKey, prepare } from '../preparation/fixtures';
import type { RehearsalProgress } from '../preparation/rehearsalModel';
import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { options } from '../coreFixtures';
import { fuelCost, vehicle } from '../intelligence/fixtures';

export const places = [
  ['บ้าน', 'ลำลูกกา คลอง 2'], ['ที่ทำงาน', 'หัวหมาก'],
  ['ฟิวเจอร์พาร์ค รังสิต', 'ต.คลองหลวง, ปทุมธานี'],
  ['เมกา บางนา', 'ต.บางแก้ว, สมุทรปราการ'],
  ['สนามบินสุวรรณภูมิ', 'อ.บางพลี, สมุทรปราการ'],
  ['ตำแหน่งปัจจุบัน', 'จุดจำลอง'],
] as const;
export const styles = ['ขับง่าย', 'เร็วที่สุด', 'ถนนที่คุ้นเคย', 'ประหยัด'];
export const aliases = ['home', 'work', 'future park', 'mega bangna', 'suvarnabhumi', 'current'];
export const avoid = ['ทางด่วน', 'การกลับรถ', 'ถนนแคบ'];
export type Pair = [number, number];

export function editSelection(key?: string) {
  if (!key || !/^[0-5]-[0-5]-[0-2]$/.test(key)) return;
  const [from, to, index] = key.split('-').map(Number);
  if (from === to) return;
  return { pair: [from!, to!] as Pair, index: index! };
}

export function changeEndpoint(pair: Pair, slot: number, place: number): Pair {
  const next: Pair = [...pair];
  if (next[1 - slot] === place) next[1 - slot] = next[slot]!;
  next[slot] = place;
  return next;
}

export function alternatives([from, to]: Pair, car = vehicle) {
  const key = [from, to].sort().join('');
  const base = ({'01': 34.2, '02': 12.4, '03': 48.7} as Record<string, number>)[key] ?? 20 + from + to;
  const reverse = from > to;
  return options.map(([name, minutes, , toll, percent, icon], index) => {
    const distance = +(base + [2.3, 0, -2.1][index]! + (reverse ? 0.9 : 0)).toFixed(1);
    const time = index === 1 && key === '03' ? 66 : key === '01' ? minutes + (reverse ? 7 : 0) :
      Math.round(distance * [1.25, 1.94, 2.36][index]!);
    return { name, time, toll, icon, distance, percent: index === 1 && key === '02' ? 76 : index === 1 && key === '03' ? 61 : percent - (reverse ? 2 : 0),
      cost: Math.round(fuelCost(distance, car)) + toll, difficulty: [45, 20, 55][index]! };
  });
}

export function title([from, to]: Pair) {
  return places[from]![0] + ' → ' + places[to]![0];
}

function saved(id: number, pair: Pair) {
  return { id, pair, name: title(pair), index: 1 };
}
export type Saved = ReturnType<typeof saved>;

function usePlanning() {
  const [pair, setPair] = useState<Pair>([0, 1]);
  const [filter, setFilter] = useState(1);
  const [style, setStyle] = useState(0);
  const [flags, setFlags] = useState([false, true, false]);
  const [routes, setRoutes] = useState([saved(1, [0, 1]), saved(2, [1, 0]), saved(3, [0, 2]), saved(4, [0, 3])]);
  const [plate, setPlate] = useState('กท 1234');
  const recommended = flags[0] ? 2 : style === 1 ? 0 : style === 3 ? 2 : 1;
  const index = [recommended, 0, 1, 1, 2][filter]!;
  const { vehicle: car } = useSettings().settings;
  const [reviews, setReviews] = useState<Record<string, string[]>>({});
  const [departures, setDepartures] = useState<Record<string, DeparturePlan>>({});
  const [sessions, setSessions] = useState<Record<string, RehearsalProgress>>({});

  function forRoute(pair: Pair, index: number) {
    const options = alternatives(pair, car);
    const key = preparationKey(pair, index);
    function saveDeparture(plan: DeparturePlan) {
      setDepartures(current => ({ ...current, [key]: plan }));
    }
    function updateRehearsal(progress: RehearsalProgress) {
      setSessions(current => ({ ...current, [key]: progress }));
      if (progress.completed) review('rehearsal');
    }
    const preparation = prepare(options[index]!, index, reviews[key] ?? []);
    function review(id: string) {
      setReviews(current => {
        const previous = current[key] ?? [];
        return previous.includes(id) ? current : { ...current, [key]: [...previous, id] };
      });
    }
    const labels = {
      origin: pair[0] < 2 ? places[pair[0]]![1].split(' ')[0]! : places[pair[0]]![0],
      destination: pair[1] < 2 ? places[pair[1]]![1].split(' ')[0]! : places[pair[1]]![0],
      familiar: options[1]!.time, economy: options[2]!.time,
    };
    return { pair, index, options, labels, key, preparation, review,
      departure: departures[key], saveDeparture, rehearsal: sessions[key], updateRehearsal };
  }

  function select(value: number) {
    setFilter([1, 3, 4][value]!);
  }
  function choose(slot: number, place: number) {
    setPair(changeEndpoint(pair, slot, place));
    setFilter(0);
  }
  function open(route: Saved) {
    setPair(route.pair);
    select(route.index);
  }
  function save(name: string, pair: Pair, index: number) {
    setRoutes(current => [...current, { id: Date.now(), pair, index, name }]);
  }
  return { ...forRoute(pair, index), scoped: false, forRoute, choose, select, filter, rank: setFilter, recommended,
    style, setStyle, flags, setFlags, routes, setRoutes, open, save, plate, setPlate };
}

const Context = createContext<ReturnType<typeof usePlanning> | null>(null);
export function PlanningProvider({children}: PropsWithChildren) {
  return <Context.Provider value={usePlanning()}>{children}</Context.Provider>;
}
export const usePlan = () => useContext(Context)!;

// History can inspect a different route without replacing the active plan.
export function PreparationScope({ children, selection }: PropsWithChildren<{selection: { pair: Pair; index: number }}>) {
  const plan = usePlan();
  return <Context.Provider value={{ ...plan, scoped: true, ...plan.forRoute(selection.pair, selection.index) }}>
    {children}
  </Context.Provider>;
}
