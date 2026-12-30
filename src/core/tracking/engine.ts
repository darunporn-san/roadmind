import { connect, LocationProvider, LocationSample, normalize, Source, TrackingInput } from '../location/sample';

type State = 'idle' | 'recording' | 'paused' | 'interrupted' | 'stopped';
type Quality = 'start' | 'movement' | 'stationary' | 'duplicate' | 'reversed' | 'gap' | 'uncertain' | 'jump';
type Reading = ReturnType<typeof normalize>;
interface TripProvider<S extends Source> extends LocationProvider<S> {
  pause(): void;
  resume(): void;
}

export const limits = { gapMs: 10_000, accuracyMeters: 50, speedMps: 55, driftMeters: 5 } as const;

export function distanceMeters(a: LocationSample, b: LocationSample) {
  const radians = Math.PI / 180;
  const latitude = (b.latitude - a.latitude) * radians;
  const longitude = (b.longitude - a.longitude) * radians;
  const h = Math.sin(latitude / 2) ** 2 +
    Math.cos(a.latitude * radians) * Math.cos(b.latitude * radians) * Math.sin(longitude / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.sqrt(Math.min(1, h)));
}

interface Decision {
  readonly sequence: number;
  readonly segment: number;
  readonly quality: Quality;
  readonly meters: number;
}

export interface ActiveCheckpoint<S extends Source> {
  readonly sessionId: string;
  readonly source: S;
  readonly nextSequence: number;
  readonly lastTime: number | undefined;
  readonly lastAccepted: LocationSample | undefined;
  readonly segment: number;
  readonly totalMeters: number;
  readonly elapsedMs: number;
}

export class TrackingEngine<S extends Source> implements TrackingInput<S> {
  private status: State = 'idle';
  private readonly records: { raw: unknown; reading: Reading }[] = [];
  private readonly processed: Decision[] = [];
  private anchor?: LocationSample;
  private lastTime?: number;
  private segment = 0;
  private total = 0;
  private duration = 0;
  private generation = 0;
  private sequence = 0;
  private lastAccepted?: LocationSample;

  constructor(private readonly provider: TripProvider<S>, private readonly onUpdate?: () => void) {}

  get source() { return this.provider.source; }
  get state() { return this.status; }
  get rawSamples() { return this.records as ReadonlyArray<(typeof this.records)[number]>; }
  get decisions() { return this.processed as readonly Decision[]; }
  get totalMeters() { return this.total; }
  get elapsedMs() { return this.duration; }

  checkpoint(sessionId: string, includeEmpty = false): ActiveCheckpoint<S> | undefined {
    if (this.status === 'stopped' || (!includeEmpty && this.lastTime === undefined)) return undefined;
    return {
      sessionId, source: this.source, nextSequence: this.sequence,
      lastTime: this.lastTime, lastAccepted: this.lastAccepted && { ...this.lastAccepted },
      segment: this.segment, totalMeters: this.total, elapsedMs: this.duration,
    };
  }

  restore(sessionId: string, checkpoint: ActiveCheckpoint<Source>) {
    if (checkpoint.sessionId !== sessionId || checkpoint.source !== this.source ||
        (checkpoint.lastAccepted && checkpoint.lastAccepted.source !== this.source)) {
      throw new Error('Checkpoint session or source mismatch');
    }
    if (this.status !== 'idle') return;
    this.status = 'interrupted';
    this.sequence = checkpoint.nextSequence;
    this.lastTime = checkpoint.lastTime;
    this.lastAccepted = checkpoint.lastAccepted && { ...checkpoint.lastAccepted };
    this.segment = checkpoint.segment;
    this.total = checkpoint.totalMeters;
    this.duration = checkpoint.elapsedMs;
  }

  start() {
    if (this.status !== 'idle') return;
    this.subscribe();
  }

  resume() {
    if (this.status === 'paused') {
      this.status = 'recording';
      this.provider.resume();
    } else if (this.status === 'interrupted') {
      this.subscribe();
    }
  }

  private subscribe() {
    this.status = 'recording';
    const generation = ++this.generation;
    try {
      connect(this.provider, {
        source: this.source,
        accept: (raw, reading) => {
          if (generation === this.generation) this.accept(raw, reading);
        },
      });
    } catch (error) {
      this.interrupt();
      throw error;
    }
  }

  pause() {
    if (this.status !== 'recording') return;
    this.status = 'paused';
    this.anchor = undefined;
    this.provider.pause();
  }

  interrupt() {
    if (this.status !== 'recording' && this.status !== 'paused') return;
    this.status = 'interrupted';
    this.generation++;
    this.anchor = undefined;
    this.provider.stop();
  }

  stop() {
    if (this.status === 'stopped') return;
    const subscribed = this.status === 'recording' || this.status === 'paused';
    this.status = 'stopped';
    this.generation++;
    if (subscribed) this.provider.stop();
  }

  accept(raw: unknown, reading: Reading) {
    if (this.status !== 'recording') return;
    const { sample } = reading;
    if (sample.source !== this.source) throw new Error('Sample source mismatch');
    this.records.push({ raw: { ...raw as object }, reading });
    const decision = this.classify(sample);
    this.processed.push({ sequence: this.sequence++, segment: this.segment, ...decision });
    if (this.anchor === sample) this.lastAccepted = sample;
    this.total += decision.meters;
    this.onUpdate?.();
  }

  private classify(sample: LocationSample): Pick<Decision, 'quality' | 'meters'> {
    const time = sample.captured_at;
    if (this.lastTime !== undefined) {
      if (time === this.lastTime) return { quality: 'duplicate', meters: 0 };
      if (time < this.lastTime) return { quality: 'reversed', meters: 0 };
      if (this.anchor && time - this.lastTime <= limits.gapMs) this.duration += time - this.lastTime;
    }
    this.lastTime = time;

    if (sample.accuracy !== null && sample.accuracy > limits.accuracyMeters) {
      this.anchor = undefined;
      return { quality: 'uncertain', meters: 0 };
    }
    const previous = this.anchor;
    if (!previous || time - previous.captured_at > limits.gapMs) {
      this.anchor = sample;
      this.segment++;
      return { quality: previous ? 'gap' : 'start', meters: 0 };
    }
    const meters = distanceMeters(previous, sample);
    const seconds = (time - previous.captured_at) / 1000;
    if (meters / seconds > limits.speedMps) return { quality: 'jump', meters: 0 };
    if (sample.speed === 0 && meters <= limits.driftMeters) {
      // Keep the stationary anchor so successive jitter cannot accumulate.
      return { quality: 'stationary', meters: 0 };
    }
    this.anchor = sample;
    return { quality: 'movement', meters };
  }
}
