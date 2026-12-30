import { options, sampleTrips } from '../../src/shared/coreFixtures';
import { expenses, roads } from '../../src/shared/intelligence/fixtures';
import { vehicle } from '../../src/shared/settings/vehicle';
import { prepare } from '../../src/shared/preparation/fixtures';
import { bangkok, costInputs, departureTime, estimateCost, initialPlan } from '../../src/shared/preparation/estimates';
import { learningProgress, tripSelection } from '../../src/shared/preparation/learning';
import { playedSteps, rehearse } from '../../src/shared/preparation/rehearsalModel';

const [name, time, , toll, percent, icon] = options[1];
const route = {
  name, time, distance: 34.2, toll, percent, icon, difficulty: 20, cost: 138,
};

test('Bangkok arrival, buffer changes and midnight across a year boundary', () => {
  const plan = { ...initialPlan, target: Date.parse('2027-01-01T00:10:00+07:00'), parking: 7 };
  const result = departureTime(plan, route.time);
  expect(bangkok(result.departure)).toEqual({ date: '31 ธ.ค. 2569', time: '23:00' });
  expect(bangkok(result.arrival)).toEqual({ date: '1 ม.ค. 2570', time: '00:10' });
  expect(departureTime({ ...plan, mode: 'departure', target: result.departure }, route.time)).toEqual(result);
  expect(bangkok(departureTime({ ...plan, parking: 0, preparation: 0 }, route.time).departure).time).toBe('23:12');
});

test('vehicle rates and one-time charges apply to both estimates without writing records', () => {
  const before = JSON.stringify([sampleTrips, expenses(0), roads]);
  const inputs = { ...costInputs({ ...vehicle, kmPerLitre: 10, bahtPerLitre: 40 }, route), parking: '20', other: '5' };
  const single = estimateCost(route, inputs, false)!;
  const round = estimateCost(route, inputs, true)!;
  expect(single.litres).toBeCloseTo(3.42);
  expect(single.fuel).toBeCloseTo(136.8);
  expect(single.total).toBeCloseTo(201.8);
  expect(round).toMatchObject({ distance: 68.4, toll: 80, parking: 20, other: 5 });
  expect(round.total).toBeCloseTo(378.6);
  expect(JSON.stringify([sampleTrips, expenses(0), roads])).toBe(before);
});

test.each(['0', '-1', '', 'NaN', 'Infinity', '1.2.3', '1e3'])('reject invalid fuel rate %s', value => {
  const inputs = costInputs(vehicle, route);
  expect(estimateCost(route, { ...inputs, efficiency: value }, false)).toBeUndefined();
  expect(estimateCost(route, { ...inputs, price: value }, false)).toBeUndefined();
  if (value !== '0') {
    for (const key of ['toll', 'parking', 'other']) {
      expect(estimateCost(route, { ...inputs, [key]: value }, false)).toBeUndefined();
    }
  }
});

test('reviews and played checkpoints never add visits or change direction-specific history', () => {
  const initial = prepare(route, 1, []);
  const session = rehearse(initial, [], 'บ้าน', 'ที่ทำงาน');
  const first = session.steps[1]!.second;
  const played = playedSteps(session, 0, first);
  expect(playedSteps(session, 0, first, played)).toEqual(played);
  const before = learningProgress('0-1-1', initial);
  const after = learningProgress('0-1-1', prepare(route, 1, [initial.lessons[0]!.id, initial.points[0]!.id]),
    { second: first, completed: false, playedSteps: played });
  expect(after).toMatchObject({ lessons: 1, junctions: 1, critical: 1, rehearsalSteps: 1 });
  expect(after.preparation.percent).toBeGreaterThan(before.preparation.percent);
  expect(after.familiarity).toEqual(before.familiarity);
  expect(learningProgress('1-0-1', initial).familiarity?.route.direction).toBe('return');
  expect(learningProgress('0-1-0', initial).familiarity).toBeUndefined();
  expect(tripSelection('home')).toEqual({ pair: [1, 0], index: 1 });
});
