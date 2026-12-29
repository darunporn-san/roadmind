import { sampleTrips } from '@/shared/coreFixtures';
import { monthlyReport, recordFor, replayAt } from '@/shared/history/records';

it('keeps recorded sample IDs separate from projected route geometry and clamps replay', () => {
  for (const trip of sampleTrips) {
    const { record, route, seconds } = recordFor(trip.id);
    expect(record.segments.flatMap(segment => segment.pointIds)).toEqual(
      record.samples.slice(1).flatMap((point, i) => [record.samples[i]!.id, point.id]));
    expect(replayAt(record, -1).marker).toEqual(route.geometry[0]);
    expect(replayAt(record, seconds + 1).marker).toEqual(route.geometry.at(-1));
    expect(replayAt(record, seconds).speed).toBe(0);
  }
});

it('reconciles monthly totals and route filters with the same local trips', () => {
  const all = monthlyReport(0);
  expect(all.count).toBe(24);
  expect(all.distance).toBe(428.5);
  expect(all.toll).toBe(80);
  expect(all.fuel).toBeCloseTo(1229.3);
  expect(all.weeks.reduce((a, b) => a + b, 0)).toBe(all.distance);
  expect(monthlyReport(1).distance + monthlyReport(2).distance).toBe(all.distance);
});
