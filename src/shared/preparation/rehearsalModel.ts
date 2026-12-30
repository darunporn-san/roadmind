import type { MapPoint } from '../intelligence/fixtures';
import type { DrivingPreparation, VisualLearningAsset } from './fixtures';

export type RehearsalStep = {
  title: string;
  road: string;
  note: string;
  asset: VisualLearningAsset;
  distance: number;
  second: number;
};
export type RouteRehearsal = {
  geometry: readonly MapPoint[];
  duration: number;
  steps: RehearsalStep[];
};
export type RehearsalProgress = { second: number; completed: boolean; playedSteps?: number[] };

export function playedSteps(session: RouteRehearsal, from: number, to: number, previous: number[] = []) {
  const reached = session.steps.filter(step => step.second > from && step.second <= to);
  return [...new Set([...previous, ...reached.map(step => step.second)])];
}

export function rehearse(plan: DrivingPreparation, geometry: readonly MapPoint[], origin: string, destination: string): RouteRehearsal {
  const { route, points } = plan;
  const duration = route.time * 6;
  const first = points[route.toll ? 2 : 0]!;
  const second = points[points.length - 2]!;
  const steps = [
    { title: 'ออกเดินทาง', road: origin, note: 'สังเกตทางออกและป้ายถนน', asset: 'city', distance: 0 },
    { title: first.category, road: 'ถนนหลัก', note: first.junction.steps[0]!, asset: first.asset, distance: first.distance },
    { title: second.category, road: 'ถนนช่วงปลายทาง', note: second.junction.steps[1]!, asset: second.asset, distance: second.distance },
    { title: 'ถึงปลายทาง', road: destination, note: 'ดูทางเข้าและจุดจอดรถ', asset: 'building', distance: route.distance },
  ] satisfies Omit<RehearsalStep, 'second'>[];
  return {
    geometry, duration,
    steps: steps.map(step => ({ ...step, second: Math.round(step.distance / route.distance * duration) })),
  };
}

export function markerAt({ geometry, duration }: RouteRehearsal, second: number): MapPoint {
  const position = Math.min(1, Math.max(0, second / duration)) * (geometry.length - 1);
  const index = Math.floor(position);
  const [x, y] = geometry[index]!;
  const [nextX, nextY] = geometry[index + 1] ?? geometry[index]!;
  const fraction = position - index;
  return [x + (nextX - x) * fraction, y + (nextY - y) * fraction];
}

export function advance(session: RouteRehearsal, time: number, delta: number) {
  const next = session.steps.find(step => step.second > time)?.second ?? session.duration;
  const second = Math.min(next, time + delta);
  return { second, paused: second === next, completed: second === session.duration };
}
