import { fuelCost, vehicle } from './settings/vehicle';

// Fixed December sample. Day 29 represents today in the preview.
export const sampleTrips = Array.from({ length: 24 }, (_, index) => {
  const distance = [34, 35, 12][index] ?? (index === 23 ? 17.5 : 16.5);
  const minutes = [58, 65, 24][index] ?? (index === 23 ? 31 : 28);
  return {
    id: index,
    day: [29, 28, 28][index] ?? 27 - index,
    name: ['บ้าน → ที่ทำงาน', 'ที่ทำงาน → บ้าน', 'บ้าน → ฟิวเจอร์พาร์ค'][index] ??
      (index % 2 ? 'บ้าน → ที่ทำงาน' : 'ที่ทำงาน → บ้าน'),
    time: ['07:15 – 08:13', '18:05 – 19:10', '12:30 – 12:54'][index] ?? '07:15 – 07:43',
    distance,
    minutes,
    expense: index === 0 ? 115 : 75,
  };
});

export function summary(filter = 2, car = vehicle) {
  const trips = sampleTrips.filter(trip => filter === 0 ? trip.day === 29 : filter === 1 ? trip.day >= 28 : true);
  const total = (field: 'distance' | 'minutes' | 'expense') => trips.reduce((sum, trip) => sum + trip[field], 0);
  const minutes = total('minutes');
  const weeks = [0, 1, 2, 3].map(week => trips.reduce((sum, trip) =>
    sum + (Math.min(3, Math.floor((trip.day - 1) / 7)) === week ? trip.distance : 0), 0));
  return {
    trips, weeks, distance: total('distance'),
    duration: Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0'),
    // The approved core preview has its own illustrative baseline.
    expense: '฿' + (total('expense') + fuelCost(total('distance'), car) - fuelCost(total('distance')))
      .toLocaleString('en-US', { maximumFractionDigits: 2 }),
  };
}

export const month = summary();
export const options = [
  ['เร็วที่สุด', 45, 36, 90, 72, 'routes'],
  ['คุ้นเคยที่สุด', 58, 34, 40, 92, 'road'],
  ['ประหยัด', 75, 32, 0, 58, 'wallet'],
] as const;
