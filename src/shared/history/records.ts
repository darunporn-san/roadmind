import { vehicle } from '../settings/vehicle';
import { sampleTrips } from '../coreFixtures';
import { expenseFor, roads, routes, routeTrips, type MapPoint, type TripPoint, type TripSegment } from '../intelligence/fixtures';

export type ReplaySample = TripPoint & { elapsedSeconds: number; speedKmh: number; headingDegrees: number };
export type RecordedTrip = { tripId: number; samples: ReplaySample[]; segments: TripSegment[] };

export function recordFor(id: number, car = vehicle) {
  const trip = sampleTrips.find(item => item.id === id) ?? sampleTrips[0]!;
  const route = routes.find(item => item.id === routeTrips.find(link => link.tripId === trip.id)?.routeId)!;
  const points = route.geometry;
  const seconds = trip.minutes * 60;
  const average = Math.round(trip.distance * 3600 / seconds);
  const start = Date.parse('2026-12-' + String(trip.day).padStart(2, '0') + 'T' + trip.time.slice(0, 5) + ':00+07:00');
  const samples: ReplaySample[] = points.map(([x, y], index) => {
    const elapsedSeconds = Math.round(seconds * index / (points.length - 1));
    const next = points[index + 1] ?? points[index]!;
    return {
      id: trip.id + '-' + index, tripId: trip.id, elapsedSeconds,
      timestamp: new Date(start + elapsedSeconds * 1000).toISOString(),
      latitude: 14 - y / 1000, longitude: 100 + x / 1000, accuracyMeters: 8,
      speedKmh: index === points.length - 1 ? 0 : index === 1 ? average + 20 : average,
      headingDegrees: Math.round((Math.atan2(next[0] - x, y - next[1]) * 180 / Math.PI + 360) % 360),
    };
  });
  const learned = roads.filter(road => road.segment.direction === route.direction &&
    road.visits.some(visit => visit.tripId === trip.id));
  const segments: TripSegment[] = points.slice(1).map((point, index) => ({
    id: trip.id + ':segment:' + index, tripId: trip.id, direction: route.direction,
    geometry: [points[index]!, point], pointIds: [samples[index]!.id, samples[index + 1]!.id],
    roadSegmentId: learned[index]?.segment.id,
  }));
  const record: RecordedTrip = { tripId: trip.id, samples, segments };
  return { trip, route, record, learned, average, seconds, expense: expenseFor(trip, car),
    peak: Math.max(...samples.map(point => point.speedKmh)) };
}

export function replayAt(record: RecordedTrip, time: number) {
  const { samples, segments } = record;
  const end = samples[samples.length - 1]!.elapsedSeconds;
  const elapsed = Math.min(end, Math.max(0, time));
  const index = segments.findIndex((_, i) => samples[i + 1]!.elapsedSeconds >= elapsed);
  const a = samples[index]!;
  const b = samples[index + 1]!;
  const fraction = (elapsed - a.elapsedSeconds) / (b.elapsedSeconds - a.elapsedSeconds);
  const [from, to] = segments[index]!.geometry;
  const marker: MapPoint = [from![0] + (to![0] - from![0]) * fraction, from![1] + (to![1] - from![1]) * fraction];
  return { marker, heading: a.headingDegrees, speed: Math.round(a.speedKmh + (b.speedKmh - a.speedKmh) * fraction) };
}

export function monthlyReport(filter: number, car = vehicle) {
  const trips = sampleTrips.filter(trip => filter === 0 || (filter === 1 ? trip.id !== 2 : trip.id === 2));
  const entries = trips.map(trip => expenseFor(trip, car));
  const visits = roads.filter(road => road.visits.some(visit => trips.some(trip => trip.id === visit.tripId)));
  return {
    count: trips.length, distance: trips.reduce((sum, trip) => sum + trip.distance, 0),
    minutes: trips.reduce((sum, trip) => sum + trip.minutes, 0),
    fuel: entries.reduce((sum, entry) => sum + entry.fuel, 0),
    toll: entries.reduce((sum, entry) => sum + entry.toll, 0),
    learned: visits.length, familiar: visits.filter(road => road.familiarity.score >= 60).length,
    weeks: [0, 1, 2, 3].map(week => trips.reduce((sum, trip) =>
      sum + (Math.min(3, Math.floor((trip.day - 1) / 7)) === week ? trip.distance : 0), 0)),
  };
}

export function clock(seconds: number) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)].map(value => String(value).padStart(2, '0')).join(':');
}
