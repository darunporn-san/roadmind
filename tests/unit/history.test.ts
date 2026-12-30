import { sampleTrips } from '@/shared/coreFixtures';
import { monthlyReport, recordFor, replayAt } from '@/shared/history/records';
import { activeTripId } from '@/shared/intelligence/TripState';
import { historyFor, tripSelection } from '@/shared/preparation/learning';
import { alternatives } from '@/shared/planning/state';
import { preparationKey } from '@/shared/preparation/fixtures';

it('links the active mall sample and all route variants to matching history', () => {
  expect(recordFor(activeTripId).route.id).toBe('mall');
  for (const id of ['work', 'home', 'mall', 'alternative']) {
    const { pair, index } = tripSelection(id)!;
    const history = historyFor(preparationKey(pair, index))!;
    expect(history.route.id).toBe(id);
    expect(alternatives(pair)[index]!.toll).toBe(history.route.toll);
  }
  expect(historyFor('0-2-1')).toBeUndefined();
});

it('keeps recorded sample IDs separate from projected route geometry and clamps replay', () => {
  for (const trip of sampleTrips) {
    const { record, route, seconds, learned } = recordFor(trip.id);
    for (const road of learned) expect(road.segment.direction).toBe(route.direction);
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
