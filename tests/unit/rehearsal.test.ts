import { prepare } from '@/shared/preparation/fixtures';
import { advance, markerAt, rehearse } from '@/shared/preparation/rehearsalModel';
import { alternatives } from '@/shared/planning/state';
import { paths } from '@/shared/planning/Visuals';
import { sampleTrips } from '@/shared/coreFixtures';

it('pauses at every checkpoint and counts completion only in preparation', () => {
  const trips = JSON.stringify(sampleTrips);
  alternatives([0, 1]).forEach((route, index) => {
    const plan = prepare(route, index, []);
    const session = rehearse(plan, paths[index]!, 'บ้าน', 'ที่ทำงาน');
    expect(session.geometry).toBe(paths[index]);
    expect(markerAt(session, -1)).toEqual(session.geometry[0]);
    expect(markerAt(session, session.duration + 1)).toEqual(session.geometry.at(-1));
    let time = 0;
    for (const step of session.steps.slice(1)) {
      const result = advance(session, time, session.duration);
      expect(result).toEqual({ second: step.second, paused: true, completed: step.second === session.duration });
      time = result.second;
    }
    expect(plan.progress.total).toBe(plan.points.length + plan.lessons.length + 1);
    expect(prepare(route, index, ['rehearsal']).progress.reviewed).toEqual(['rehearsal']);
    expect(plan.route.percent).toBe(route.percent);
  });
  expect(JSON.stringify(sampleTrips)).toBe(trips);
});
