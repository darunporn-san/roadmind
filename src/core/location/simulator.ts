import { LocationProvider, normalize } from './sample';

function ordered(data: unknown) {
  if (!Array.isArray(data)) throw new TypeError('Expected ordered samples');
  let previous = 0;
  return Array.from(data, raw => {
    const { sample, invalid } = normalize(raw);
    if (sample.captured_at < previous) throw new RangeError('Capture order reversed');
    previous = sample.captured_at;
    return { raw: { ...raw as object }, sample, invalid };
  });
}

export function importReplay(data: unknown) {
  return ordered(data).map(({ sample, invalid }) => ({
    ...sample, originalSource: sample.source, source: 'replay' as const, invalid,
  }));
}

type Rate = 1 | 2 | 5 | 10;

class Simulator<S extends 'mock' | 'replay'> implements LocationProvider<S> {
  private emit?: (raw: unknown) => void;
  private elapsed = 0;
  private index = 0;
  private paused = false;

  constructor(
    readonly source: S,
    private readonly points: readonly { captured_at: number }[],
    private readonly rate: Rate = 1,
    private readonly interval?: number,
  ) {
    if (![1, 2, 5, 10].includes(rate)) throw new RangeError('Invalid rate');
    if (interval !== undefined && (!Number.isFinite(interval) || interval <= 0)) {
      throw new RangeError('Invalid replay interval');
    }
  }

  start(emit: (raw: unknown) => void) {
    if (this.emit) return;
    this.emit = emit;
    this.advance(0);
  }

  pause() { this.paused = true; }
  resume() { this.paused = false; }

  stop() {
    this.emit = undefined;
    this.elapsed = 0;
    this.index = 0;
    this.paused = false;
  }

  advance(ms: number) {
    if (!Number.isFinite(ms) || ms < 0) throw new RangeError('Invalid interval');
    if (!this.emit || this.paused) return;
    this.elapsed += ms * this.rate;
    const origin = this.points[0]?.captured_at;
    if (origin === undefined) return;
    while (!this.paused) {
      const emit = this.emit;
      if (!emit) break;
      const point = this.points[this.index];
      if (!point) break;
      const due = this.interval === undefined ? point.captured_at - origin : this.index * this.interval;
      if (due > this.elapsed) break;
      this.index++;
      emit({ ...point });
    }
  }
}

export function mockProvider(points: readonly unknown[]) {
  const samples = ordered(points).map(({ raw, sample }) => {
    if (sample.source !== 'mock') throw new Error('Expected mock source');
    return { ...raw, captured_at: sample.captured_at };
  });
  return new Simulator('mock', samples);
}

export function replayProvider(data: unknown, rate: Rate = 1, interval?: number) {
  const samples = ordered(data).map(({ raw, sample }) => ({
    ...raw, captured_at: sample.captured_at, originalSource: sample.source, source: 'replay',
  }));
  return new Simulator('replay', samples, rate, interval);
}
