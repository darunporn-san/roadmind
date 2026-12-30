import { connect, normalize } from '../../src/core/location/sample';
import { mockProvider, replayProvider, importReplay } from '../../src/core/location/simulator';

const first = { source: 'mock', captured_at: 1000, latitude: 13, longitude: 100, speed: 0, heading: 0 };
const next = { ...first, captured_at: 2000, latitude: 13.0001, speed: 11 };
const route = [first, next, next, { ...next, captured_at: 62000, accuracy: 80 }];

test('preserves zero and flags invalid measurements', () => {
  const { sample, invalid } = normalize({ ...first, accuracy: 0, altitude: Infinity });
  expect(sample).toMatchObject({ speed: 0, heading: 0, accuracy: null, altitude: null });
  expect(invalid).toEqual(['accuracy', 'altitude']);
});

test.each([{ latitude: 91 }, { longitude: NaN }, { captured_at: -1 }, { source: 'unknown' }])(
  'rejects invalid required inputs %j', fields => {
    expect(() => normalize({ ...first, ...fields })).toThrow();
  },
);

test('rejects unordered imports and retains provenance', () => {
  expect(() => importReplay([next, first])).toThrow();
  expect(importReplay(route)[0]).toMatchObject({ source: 'replay', originalSource: 'mock' });
});

test('mock clock pauses, resets and keeps duplicates and gaps', () => {
  const provider = mockProvider(route);
  const accept = jest.fn();
  connect(provider, { source: 'mock', accept });
  provider.pause();
  provider.advance(1000);
  expect(accept).toHaveBeenCalledTimes(1);
  provider.resume();
  provider.advance(1000);
  expect(accept).toHaveBeenCalledTimes(3);
  provider.stop();
  provider.start(accept);
  expect(accept).toHaveBeenCalledTimes(4);
});

test.each([1, 2, 5, 10] as const)('replay at %ix preserves timestamps', rate => {
  const provider = replayProvider(route, rate);
  const accept = jest.fn();
  connect(provider, { source: 'replay', accept });
  provider.advance(61000 / rate - 1);
  expect(accept).toHaveBeenCalledTimes(3);
  provider.advance(1);
  expect(accept).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({
    sample: expect.objectContaining({ captured_at: 62000, source: 'replay' }),
  }));
});

test('rejects simulated samples at GPS intake', () => {
  const accept = jest.fn();
  expect(() => connect({
    source: 'gps', start: emit => emit(first), stop() {},
  }, { source: 'gps', accept })).toThrow();
  expect(accept).not.toHaveBeenCalled();
});
test('mock intake preserves raw measurements and validation flags', () => {
  const accept = jest.fn();
  connect(mockProvider([{ ...first, speed: -1 }]), { source: 'mock', accept });
  expect(accept).toHaveBeenCalledWith(expect.objectContaining({ speed: -1 }),
    expect.objectContaining({ invalid: ['speed'] }));
});

import { scenarios } from '../fixtures/gps';

test.each(Object.entries(scenarios))('deterministic intake for %s', (_, points) => {
  const mock = mockProvider(points);
  const collect = () => {
    const received: unknown[] = [];
    connect(mock, { source: 'mock', accept: (_, result) => received.push(result.sample) });
    mock.advance(3600000);
    mock.stop();
    return received;
  };
  const expected = points.map(point => normalize(point).sample);
  expect(collect()).toEqual(expected);
  expect(collect()).toEqual(expected);
  const replay = replayProvider(points, 10);
  const received: unknown[] = [];
  connect(replay, { source: 'replay', accept: (_, result) => received.push(result.sample) });
  replay.advance(360000);
  expect(received).toEqual(expected.map(sample => ({ ...sample, source: 'replay' })));
});

test('rejects malformed imports and timing settings', () => {
  expect(() => importReplay({})).toThrow();
  expect(() => importReplay(Array(2))).toThrow();
  expect(() => replayProvider(route, 0 as 1)).toThrow();
  expect(() => replayProvider(route, 1, NaN)).toThrow();
  expect(() => mockProvider([{ ...first, source: 'gps' }])).toThrow();
});

test('fixed timing preserves raw flags and allows interruption during delivery', () => {
  const provider = replayProvider([{ ...first, heading: 360 }, next, next], 2, 100);
  const accept = jest.fn(() => provider.pause());
  connect(provider, { source: 'replay', accept });
  expect(accept).toHaveBeenCalledWith(expect.objectContaining({ heading: 360 }),
    expect.objectContaining({ invalid: ['heading'] }));
  provider.resume();
  provider.advance(49);
  expect(accept).toHaveBeenCalledTimes(1);
  provider.advance(100);
  expect(accept).toHaveBeenCalledTimes(2);
  provider.stop();
  provider.advance(100);
  expect(accept).toHaveBeenCalledTimes(2);
});
