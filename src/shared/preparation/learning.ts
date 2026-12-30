import { sampleTrips } from '../coreFixtures';
import { roads, routes, routeTrips, type FrequentRoute } from '../intelligence/fixtures';
import type { Pair } from '../planning/state';
import type { DrivingPreparation, PreparationProgress } from './fixtures';
import type { RehearsalProgress } from './rehearsalModel';

export type RoadFamiliaritySummary = {
  route: FrequentRoute;
  drives: number;
  visits: number;
  driven: number;
  unfamiliar: number;
  distance: number;
  minutes: number;
  weeklyDrives: number[];
};

export type LearningProgress = {
  preparation: PreparationProgress;
  lessons: number;
  critical: number;
  junctions: number;
  rehearsalSteps: number;
  familiarity?: RoadFamiliaritySummary;
};

// Only explicit mock variant links qualify. Other combinations have unknown coverage.
const linkedRoutes: Record<string, string> = {
  '0-1-1': 'work', '1-0-1': 'home', '0-2-2': 'mall', '0-1-2': 'alternative',
};

export function historyFor(key: string): RoadFamiliaritySummary | undefined {
  const route = routes.find(item => item.id === linkedRoutes[key]);
  if (!route) return;
  const trips = sampleTrips.filter(trip => routeTrips.some(link =>
    link.routeId === route.id && link.tripId === trip.id));
  const visits = roads.filter(road => road.segment.direction === route.direction)
    .map(road => road.visits.filter(visit => trips.some(trip => trip.id === visit.tripId)).length);
  return {
    route, drives: trips.length, visits: visits.reduce((sum, count) => sum + count, 0),
    driven: visits.filter(Boolean).length, unfamiliar: visits.filter(count => !count).length,
    distance: trips.reduce((sum, trip) => sum + trip.distance, 0),
    minutes: trips.reduce((sum, trip) => sum + trip.minutes, 0),
    weeklyDrives: [0, 1, 2, 3].map(week => trips.filter(trip =>
      Math.min(3, Math.floor((trip.day - 1) / 7)) === week).length),
  };
}

export function learningProgress(key: string, plan: DrivingPreparation, rehearsal?: RehearsalProgress): LearningProgress {
  const reviewed = (item: {id: string}) => plan.progress.reviewed.includes(item.id);
  const points = plan.points.filter(reviewed);
  return {
    preparation: plan.progress, lessons: plan.lessons.filter(reviewed).length,
    critical: points.length, junctions: points.filter(point => point.group === 1).length,
    rehearsalSteps: rehearsal?.playedSteps?.length ?? 0, familiarity: historyFor(key),
  };
}

export function tripSelection(routeId: string): { pair: Pair; index: number } | undefined {
  const key = Object.keys(linkedRoutes).find(key => linkedRoutes[key] === routeId);
  if (!key) return;
  const [origin, destination, index] = key.split('-').map(Number);
  return { pair: [origin!, destination!], index: index! };
}
