import * as Location from 'expo-location';
import { TripSession } from '../../src/core/tracking/session';
import { decode, encode, type RecoveryStore } from '../../src/core/tracking/recovery';

jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  requestForegroundPermissionsAsync: jest.fn(),
  getForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));

const request = jest.mocked(Location.requestForegroundPermissionsAsync);
const check = jest.mocked(Location.getForegroundPermissionsAsync);
const services = jest.mocked(Location.hasServicesEnabledAsync);
const watch = jest.mocked(Location.watchPositionAsync);
const granted = { granted: true, canAskAgain: true, android: { accuracy: 'fine' } } as Location.LocationPermissionResponse;
const remove = jest.fn();
let payload: string | undefined;
const store: RecoveryStore = {
  load: () => payload ? decode(payload) : undefined,
  save: point => { payload = encode(point); },
  clear: () => { payload = undefined; },
};
function launch() {
  const session = new TripSession(jest.fn());
  session.initialize(() => store);
  return session;
}
function sample(timestamp: number, latitude: number) {
  watch.mock.calls.at(-1)![1]({
    timestamp, coords: { latitude, longitude: 100, accuracy: 3, speed: 10,
      altitude: null, altitudeAccuracy: null, heading: null },
  });
}

beforeEach(() => {
  jest.useFakeTimers({ now: 10000 });
  jest.resetAllMocks();
  payload = undefined;
  request.mockResolvedValue(granted);
  check.mockResolvedValue(granted);
  services.mockResolvedValue(true);
  watch.mockResolvedValue({ remove });
});
afterEach(() => jest.useRealTimers());

test.each([['denied', true], ['blocked', false]] as const)('%s leaves no active state', async (issue, canAskAgain) => {
  request.mockResolvedValue({ ...granted, granted: false, canAskAgain });
  const session = launch();
  await session.start();
  expect(session.view.issue).toBe(issue);
  expect(watch).not.toHaveBeenCalled();
  expect(payload).toBeUndefined();
});

test('disabled services and approximate permission', async () => {
  const session = launch();
  services.mockResolvedValueOnce(false);
  await session.start();
  expect(session.view.issue).toBe('disabled');
  request.mockResolvedValue({ ...granted, android: { accuracy: 'coarse' } });
  await session.start();
  expect(session.view.approximate).toBe(true);
  session.end(false);
});

test('durable recovery before first fix requires a choice, discard clears the slot', async () => {
  const first = launch();
  await first.start();
  first.interrupt('background');
  const second = launch();
  expect(second.view).toMatchObject({ running: false, active: true });
  expect(watch).toHaveBeenCalledTimes(1);
  expect(second.end(false)).toBe(true);
  expect(launch().view.active).toBe(false);
});

test('duplicate, jump, pause, restart, resume, timeout and finish', async () => {
  const first = launch();
  await Promise.all([first.start(), first.start()]);
  expect(request).toHaveBeenCalledTimes(1);
  sample(8000, 13);
  sample(9000, 13.0001);
  const saved = payload;
  sample(9000, 14);
  expect(payload).toBe(saved);
  sample(10000, 14);
  expect(first.view.meters).toBeCloseTo(11.12);
  expect(first.view.speed).toBeUndefined();
  first.interrupt();
  expect(remove).toHaveBeenCalledTimes(1);
  expect(payload).not.toMatch(/latitude|longitude/);
  const second = launch();
  expect(second.view.meters).toBeCloseTo(11.12);
  await second.start();
  expect(check).toHaveBeenCalledTimes(1);
  sample(11000, 14);
  sample(12000, 14.0001);
  expect(second.view.meters).toBeCloseTo(22.24);
  expect(second.view.speed).toBe(36);
  await jest.advanceTimersByTimeAsync(10000);
  expect(second.view.issue).toBe('signal');
  expect(remove).toHaveBeenCalledTimes(2);
  expect(second.end(true)).toBe(true);
  expect(payload).toBeUndefined();
});

test('late subscription and callbacks after stop are disposed', async () => {
  let settle!: (value: Location.LocationSubscription) => void;
  watch.mockImplementationOnce(() => new Promise(resolve => { settle = resolve; }));
  const session = launch();
  await session.start();
  session.end(false);
  sample(10000, 13);
  settle({ remove });
  await jest.advanceTimersByTimeAsync(0);
  expect(remove).toHaveBeenCalledTimes(1);
  expect(payload).toBeUndefined();
});

test('invalid state is retained and prevents recording', async () => {
  payload = '{"version":1,"totalMeters":-1}';
  const session = launch();
  await session.start();
  expect(session.view.issue).toBe('storage');
  expect(request).not.toHaveBeenCalled();
  expect(payload).toContain('-1');
});
