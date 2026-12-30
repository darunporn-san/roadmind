import { mockProvider, replayProvider } from '../../src/core/location/simulator';
import { TrackingEngine } from '../../src/core/tracking/engine';
import { scenarios } from '../fixtures/gps';

function run(points: readonly unknown[]) {
  const provider = mockProvider(points);
  const engine = new TrackingEngine(provider);
  engine.start();
  provider.advance(3_600_000);
  engine.stop();
  return engine;
}

test.each(Object.entries(scenarios))('deterministic mock and replay decisions for %s', (_, points) => {
  const first = run(points);
  expect(run(points).decisions).toEqual(first.decisions);
  const replay = replayProvider(points, 10, 100);
  const engine = new TrackingEngine(replay);
  engine.start();
  replay.advance(3_600_000);
  expect(engine.decisions).toEqual(first.decisions);
  expect(engine.totalMeters).toBe(first.totalMeters);
  expect(engine.rawSamples).toHaveLength(points.length);
  expect(engine.rawSamples[0]?.reading.sample.source).toBe('replay');
});

test('counts both legs, preserves stops and suppresses stationary drift', () => {
  const city = run(scenarios.city);
  expect(Math.abs(city.totalMeters - 22)).toBeLessThanOrEqual(5);
  expect(run(scenarios.turn).totalMeters).toBeCloseTo(city.totalMeters, 5);
  expect(run(scenarios.traffic).elapsedMs).toBe(4000);
  expect(run(scenarios.stationary).totalMeters).toBe(0);
  expect(run(scenarios.duplicate).elapsedMs).toBe(1000);
  expect(run(scenarios.duplicate).decisions.at(-1)?.quality).toBe('duplicate');
});

test('gaps, uncertain samples and spikes cannot create a false segment', () => {
  const loss = run(scenarios.loss);
  expect(loss.decisions.at(-1)).toMatchObject({ quality: 'gap', segment: 2, meters: 0 });
  expect(run(scenarios.inaccurate).totalMeters).toBe(0);
  const jump = run(scenarios.jump);
  expect(jump.decisions[2]).toMatchObject({ quality: 'jump', meters: 0 });
  expect(jump.totalMeters).toBeCloseTo(33.36, 1);
  expect(jump.rawSamples[2]?.raw).toEqual(scenarios.jump[2]);
});

const origin = { source: 'mock', captured_at: 0, latitude: 0, longitude: 0, accuracy: 50 };
function point(meters: number, ms: number) {
  return { ...origin, captured_at: ms, latitude: meters * 180 / (Math.PI * 6_371_008.8) };
}

test('inclusive limits and adjacent values use capture time', () => {
  expect(run([origin, point(10, 10_000)]).totalMeters).toBeCloseTo(10);
  expect(run([origin, point(10, 10_001)]).totalMeters).toBe(0);
  expect(run([origin, { ...point(10, 1000), accuracy: 50.01 }]).totalMeters).toBe(0);
  expect(run([origin, point(55, 1000)]).totalMeters).toBeCloseTo(55);
  expect(run([origin, point(55.01, 1000)]).totalMeters).toBe(0);
  expect(run([origin, { ...point(5, 1000), speed: 0 }]).totalMeters).toBe(0);
  expect(run([origin, { ...point(5.01, 1000), speed: 0 }]).totalMeters).toBeCloseTo(5.01);
  const invalid = run([origin, { ...point(10, 1000), heading: 360 }]);
  expect(invalid.rawSamples[1]?.reading.invalid).toEqual(['heading']);
  expect(invalid.rawSamples[1]?.reading.sample.speed).toBeNull();
});

test('pause and resume keep the cursor and split the path, stop is terminal', () => {
  const provider = mockProvider(scenarios.city);
  const engine = new TrackingEngine(provider);
  engine.start();
  engine.start();
  engine.pause();
  provider.advance(1000);
  expect(engine.rawSamples).toHaveLength(1);
  engine.resume();
  provider.advance(1000);
  expect(engine.decisions[1]).toMatchObject({ segment: 2, meters: 0 });
  engine.stop();
  engine.stop();
  engine.resume();
  provider.advance(1000);
  expect(engine.rawSamples).toHaveLength(2);
});

test('rejects reversed contributions and ignores late callbacks after interruption', () => {
  const listeners: ((raw: unknown) => void)[] = [];
  const provider = {
    source: 'mock' as const,
    start: (emit: (raw: unknown) => void) => listeners.push(emit),
    pause: jest.fn(), resume: jest.fn(), stop: jest.fn(),
  };
  const engine = new TrackingEngine(provider);
  engine.start();
  listeners[0]!(point(10, 1000));
  listeners[0]!(origin);
  expect(engine.decisions[1]?.quality).toBe('reversed');
  engine.interrupt();
  engine.resume();
  listeners[0]!(point(20, 2000));
  listeners[1]!(point(30, 3000));
  engine.stop();
  listeners[1]!(point(40, 4000));
  expect(engine.rawSamples).toHaveLength(3);
  expect(engine.totalMeters).toBe(0);
  expect(provider.stop).toHaveBeenCalledTimes(2);
});

test('restores an interrupted session once without bridging the outage', () => {
  const provider = mockProvider(scenarios.city);
  const original = new TrackingEngine(provider);
  original.start();
  provider.advance(1000);
  const checkpoint = original.checkpoint('trip-1')!;
  expect(checkpoint.nextSequence).toBe(2);
  expect(checkpoint.lastAccepted).toEqual(original.rawSamples[1]?.reading.sample);
  original.stop();
  expect(original.checkpoint('trip-1')).toBeUndefined();

  const next = mockProvider([point(200, 1_700_000_020_000), point(210, 1_700_000_021_000)]);
  const recovered = new TrackingEngine(next);
  expect(() => recovered.restore('trip-2', checkpoint)).toThrow();
  recovered.restore('trip-1', checkpoint);
  recovered.restore('trip-1', checkpoint);
  expect(recovered.state).toBe('interrupted');
  expect(recovered.totalMeters).toBe(checkpoint.totalMeters);
  recovered.resume();
  expect(recovered.decisions[0]).toMatchObject({ sequence: 2, segment: 2, meters: 0 });
  next.advance(1000);
  expect(recovered.totalMeters).toBeCloseTo(checkpoint.totalMeters + 10);
  expect(recovered.elapsedMs).toBe(checkpoint.elapsedMs + 1000);
  expect(() => new TrackingEngine(replayProvider(scenarios.city)).restore('trip-1', checkpoint)).toThrow();
});
