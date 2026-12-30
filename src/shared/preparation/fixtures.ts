import type { alternatives, Pair } from '../planning/state';

export type VisualLearningAsset = 'city' | 'sign' | 'lane' | 'bridge' | 'station' | 'crossing' | 'ramp' | 'left' | 'return' | 'building' | 'garage' | 'gate' | 'lift';
export type LearningPoint = {
  id: string;
  title: string;
  description: string;
  asset: VisualLearningAsset;
  category: number;
};
export type LanePreview = { lanes: number; traffic: 'left'; direction: string };
export type JunctionPreview = { diagram: VisualLearningAsset; lane: LanePreview; steps: string[] };
export type CriticalPoint = {
  id: string;
  category: string;
  group: number;
  distance: number;
  asset: VisualLearningAsset;
  junction: JunctionPreview;
};
export type DifficultyFactor = { label: string; value: string; contribution: number };
export type RouteDifficulty = { score: number; label: string; factors: DifficultyFactor[] };
export type PreparationProgress = { reviewed: readonly string[]; total: number; percent: number };
export type DrivingPreparation = {
  route: ReturnType<typeof alternatives>[number];
  difficulty: RouteDifficulty;
  lessons: LearningPoint[];
  points: CriticalPoint[];
  progress: PreparationProgress;
};

const lessons: LearningPoint[] = [
  { id: 'overview', title: 'ภาพรวมเส้นทาง', description: 'ถนนหลักและจุดสังเกตในเมือง', asset: 'city', category: 1 },
  { id: 'lanes', title: 'ช่องทางเดินรถ', description: 'ดูเส้นแบ่งช่องทางและลูกศร', asset: 'lane', category: 3 },
  { id: 'signs', title: 'ป้ายบอกทาง', description: 'สังเกตชื่อถนนและทิศบนป้าย', asset: 'sign', category: 2 },
  { id: 'intersection', title: 'ทางแยกสำคัญ', description: 'ดูจุดตัดและทางข้ามในแผนผัง', asset: 'crossing', category: 3 },
  { id: 'landmark', title: 'จุดสังเกต', description: 'อาคารริมถนนในภาพตัวอย่าง', asset: 'station', category: 1 },
];

const scenarios = [
  ['ทางแยกซับซ้อน', 1, 'city', 'เลี้ยวซ้าย'],
  ['จุดกลับรถ', 2, 'bridge', 'กลับรถ'],
  ['ทางขึ้นทางด่วน', 3, 'sign', 'ตรงไป'],
  ['จุดเตรียมเปลี่ยนเลน', 2, 'lane', 'ตรงไป'],
  ['ทางลงทางด่วน', 3, 'ramp', 'แยกซ้าย'],
  ['ทางรวม', 1, 'city', 'ตรงไป'],
  ['ทางแยกออก', 1, 'ramp', 'แยกซ้าย'],
] as const;

export function preparationKey(pair: Pair, index: number) {
  return [...pair, index].join('-');
}

export function prepare(route: DrivingPreparation['route'], index: number, reviewed: readonly string[]): DrivingPreparation {
  const points: CriticalPoint[] = scenarios
    .filter(([, group]) => route.toll || group !== 3)
    .map(([category, group, asset, direction], position, list) => ({
      id: category,
      category,
      group,
      asset,
      distance: +(route.distance * (position + 1) / (list.length + 1)).toFixed(1),
      junction: {
        diagram: direction === 'กลับรถ' ? 'return' : direction === 'ตรงไป' ? 'lane' : 'left',
        lane: { lanes: 4, traffic: 'left', direction },
        steps: ['สังเกตเส้นแบ่งช่องทาง', 'ดูทิศลูกศรในภาพจำลอง', 'สังเกตทางแยกและทางรวม'],
      },
    }));
  const factors: DifficultyFactor[] = [
    { label: 'ทางแยก', value: [10, 8, 12][index] + ' จุด', contribution: [2, 1, 2][index]! },
    { label: 'กลับรถ', value: [2, 2, 3][index] + ' จุด', contribution: 1 },
    { label: 'ทางด่วน', value: route.toll ? '1 ช่วง' : 'ไม่มี', contribution: route.toll ? 1 : 0 },
    { label: 'ถนนซับซ้อน', value: index === 1 ? 'น้อย' : 'มาก', contribution: index === 1 ? 0 : 2 },
    { label: 'เปลี่ยนเลน', value: index === 1 ? 'ง่าย' : 'หลายครั้ง', contribution: index === 1 ? 0 : 1 },
  ];
  const score = factors.reduce((sum, factor) => sum + factor.contribution, 0);
  const total = points.length + lessons.length + 1; // One completed rehearsal per plan.
  return {
    route, lessons, points,
    difficulty: { score, label: score <= 3 ? 'ขับง่าย' : 'ปานกลาง', factors },
    progress: { reviewed, total, percent: Math.round(reviewed.length * 100 / total) },
  };
}

