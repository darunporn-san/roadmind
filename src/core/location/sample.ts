export type Source = 'gps' | 'mock' | 'replay';

export interface LocationSample {
  readonly source: Source;
  readonly captured_at: number;
  readonly latitude: number;
  readonly longitude: number;
  readonly speed: number | null;
  readonly heading: number | null;
  readonly accuracy: number | null;
  readonly altitude: number | null;
}

type Measurement = 'speed' | 'heading' | 'accuracy' | 'altitude';

export function normalize(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new TypeError('Expected a location sample');
  }
  const input = raw as Record<string, unknown>;
  const { source, captured_at, latitude, longitude } = input;
  if (source !== 'gps' && source !== 'mock' && source !== 'replay') {
    throw new TypeError('Invalid source');
  }
  if (typeof captured_at !== 'number' || !Number.isSafeInteger(captured_at) || captured_at < 0) {
    throw new RangeError('Invalid captured_at');
  }
  function coordinate(value: unknown, limit: number) {
    if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > limit) {
      throw new RangeError('Invalid coordinate');
    }
    return value;
  }
  const invalid: Measurement[] = [];
  function measurement(key: Measurement, valid: (value: number) => boolean) {
    const value = input[key];
    if (value == null) return null;
    if (typeof value === 'number' && Number.isFinite(value) && valid(value)) return value;
    invalid.push(key);
    return null;
  }
  const sample: LocationSample = {
    source, captured_at,
    latitude: coordinate(latitude, 90),
    longitude: coordinate(longitude, 180),
    speed: measurement('speed', value => value >= 0),
    heading: measurement('heading', value => value >= 0 && value < 360),
    accuracy: measurement('accuracy', value => value > 0),
    altitude: measurement('altitude', () => true),
  };
  return { sample, invalid };
}

export interface LocationProvider<S extends Source> {
  readonly source: S;
  start(emit: (raw: unknown) => void): void;
  stop(): void;
}

export interface TrackingInput<S extends Source> {
  readonly source: S;
  accept(raw: unknown, normalized: ReturnType<typeof normalize>): void;
}

export function connect<S extends Source>(
  provider: LocationProvider<S>, input: TrackingInput<NoInfer<S>>,
) {
  if (provider.source !== input.source) throw new Error('Provider source mismatch');
  provider.start(raw => {
    const normalized = normalize(raw);
    if (normalized.sample.source !== input.source) throw new Error('Sample source mismatch');
    input.accept(raw, normalized);
  });
}
