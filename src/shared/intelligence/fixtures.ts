import { sampleTrips } from '../coreFixtures';

export type Trip = (typeof sampleTrips)[number];
export type TripPoint = {
  id: string; tripId: number; timestamp: string; latitude: number; longitude: number; accuracyMeters: number;
};
export type Direction = 'outbound' | 'return';
export type MapPoint = readonly [number, number];
export type TripSegment = {
  id: string; tripId: number; pointIds: string[]; roadSegmentId?: string; direction: Direction;
  geometry: MapPoint[]; matchConfidence?: number;
};
export type RoadSegment = {
  id: string; name: string; direction: Direction; geometry: MapPoint[]; matchConfidence: number;
};
export type RoadVisit = { segmentId: string; tripId: number; date: string; distanceKm: number };
export type RoadFamiliarity = { segmentId: string; visits: number; lastVisited: string; score: number };
export type SavedPlace = { id: string; name: string; area: string };
export type FrequentRoute = {
  id: string; origin: SavedPlace; destination: SavedPlace; direction: Direction; variant: string;
  geometry: MapPoint[]; score: number; averageKm: number; averageMinutes: number; toll: number;
};
export type FrequentRouteTrip = { routeId: string; tripId: number };
export type TripExpense = {
  tripId: number; fuel: number; toll: number; total: number; status: 'estimated' | 'confirmed';
};

export const vehicle = { kmPerLitre: 12.2, bahtPerLitre: 35 };
export const fuelCost = (distance: number) => distance / vehicle.kmPerLitre * vehicle.bahtPerLitre;
export function expenseFor(trip: Trip): TripExpense {
  const fuel = fuelCost(trip.distance);
  const toll = trip.id === 0 || trip.id === 1 ? 40 : 0;
  return { tripId: trip.id, fuel, toll, total: fuel + toll, status: 'estimated' };
}
export const money = (value: number) => '฿' + value.toLocaleString('th-TH', { maximumFractionDigits: 2 });
export const dateLabel = (day: number) => day + ' ธ.ค. 2569';

export function expenses(period: number) {
  const trips = sampleTrips.filter(trip => period === 0 || trip.day >= (period === 1 ? 23 : 29));
  const entries = trips.map(expenseFor);
  const fuel = entries.reduce((sum, entry) => sum + entry.fuel, 0);
  const toll = entries.reduce((sum, entry) => sum + entry.toll, 0);
  const weeks = [0, 1, 2, 3].map(week => trips.reduce((sum, trip, index) =>
    sum + (Math.min(3, Math.floor((trip.day - 1) / 7)) === week ? entries[index]!.total : 0), 0));
  return { trips, entries, fuel, toll, total: fuel + toll, weeks,
    distance: trips.reduce((sum, trip) => sum + trip.distance, 0) };
}

// All map coordinates are percentages on a local illustration. Raw GPS stays separate.
const junctions: MapPoint[] = [
  [4, 18], [20, 15], [27, 5], [38, 26], [56, 19], [75, 8], [94, 18],
  [5, 41], [21, 35], [28, 50], [45, 45], [65, 36], [79, 40], [96, 32],
  [5, 65], [15, 58], [29, 74], [52, 69], [65, 56], [82, 66], [95, 59],
  [13, 86], [37, 87], [56, 81], [75, 89], [94, 78],
];
const connections: [number, number][] = [
  [0, 1], [3, 4], [4, 5], [1, 2], [1, 3], [5, 6], [0, 7], [1, 8], [3, 10],
  [4, 11], [5, 12], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
  [7, 14], [8, 15], [9, 16], [10, 17], [11, 18], [12, 19], [14, 15], [15, 16], [16, 17],
  [17, 18], [18, 19], [19, 20], [14, 21], [16, 22], [17, 23], [19, 24], [20, 25],
  [21, 22], [22, 23], [23, 24], [24, 25],
];
function segmentPath(index: number): MapPoint[] {
  const [start, end] = connections[index]!;
  const a = junctions[start]!;
  const b = junctions[end]!;
  const bend = index % 3 - 1;
  return [a, [(a[0] + b[0]) / 2 + bend * 3, (a[1] + b[1]) / 2 - bend * 4], b];
}
export const roads = Array.from({ length: 38 }, (_, index) => {
  const id = 'segment-' + index;
  const name = ['ถนนลำลูกกา', 'สุขาภิบาล 5', 'ทางพิเศษฉลองรัช'][index] ?? 'ถนนตัวอย่าง ' + (index + 1);
  const score = [95, 80, 65][index] ?? (index < 26 ? 60 : 25);
  const segment: RoadSegment = {
    id, name, direction: index % 2 ? 'return' : 'outbound', matchConfidence: 0.85,
    geometry: segmentPath(index),
  };
  const related = sampleTrips.filter(trip => trip.id % 3 === index % 3).slice(0, index < 26 ? 3 : 1);
  const visits: RoadVisit[] = related.map(trip => ({
    segmentId: id, tripId: trip.id, date: dateLabel(trip.day), distanceKm: 2 + index % 4,
  }));
  const familiarity: RoadFamiliarity = {
    segmentId: id, score, visits: visits.length, lastVisited: visits[0]!.date,
  };
  return { segment, familiarity, visits };
});
export const familiarCount = roads.filter(road => road.familiarity.score >= 60).length;
export function detailGeometry(segment: RoadSegment): MapPoint[] {
  const a = segment.geometry[0]!;
  const b = segment.geometry.at(-1)!;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const scale = 70 / Math.max(Math.abs(dx), Math.abs(dy));
  return segment.geometry.map(([x, y]) => [
    50 + (x - a[0] - dx / 2) * scale, 50 + (y - a[1] - dy / 2) * scale,
  ]);
}
export const places = {
  home: { id: 'home', name: 'บ้าน', area: 'ลำลูกกา' },
  work: { id: 'work', name: 'ที่ทำงาน', area: 'หัวหมาก' },
  mall: { id: 'mall', name: 'ฟิวเจอร์พาร์ค', area: 'รังสิต' },
};
const { home, work, mall } = places;
const path: MapPoint[] = [[14, 68], [32, 52], [46, 58], [65, 33], [85, 26]];
export const routes: FrequentRoute[] = [
  { id: 'work', origin: home, destination: work, direction: 'outbound', variant: 'ทางด่วน',
    geometry: path, score: 92, averageKm: 34, averageMinutes: 58, toll: 40 },
  { id: 'home', origin: work, destination: home, direction: 'return', variant: 'ทางด่วน',
    geometry: [...path].reverse(), score: 90, averageKm: 35, averageMinutes: 65, toll: 40 },
  { id: 'mall', origin: home, destination: mall, direction: 'outbound', variant: 'ไม่ใช้ทางด่วน',
    geometry: [[15, 68], [32, 40], [60, 48], [80, 20]], score: 72, averageKm: 12, averageMinutes: 24, toll: 0 },
  { id: 'alternative', origin: home, destination: work, direction: 'outbound', variant: 'ทางเลือก · ไม่ใช้ทางด่วน',
    geometry: [[14, 68], [44, 75], [68, 62], [85, 26]], score: 65, averageKm: 32, averageMinutes: 75, toll: 0 },
];
export const routeTrips: FrequentRouteTrip[] = sampleTrips.map(trip => ({
  tripId: trip.id, routeId: trip.id === 2 ? 'mall' : trip.id === 3 ? 'alternative' :
    trip.name.startsWith(work.name) ? 'home' : 'work',
}));
export const routeExpense = (route: FrequentRoute) => fuelCost(route.averageKm) + route.toll;
export const activePath: MapPoint[] = [[62, 18], [53, 35], [39, 45], [47, 58], [50, 72]];
