import { ForegroundLocation, type Issue } from '../location/foreground';
import { TrackingEngine } from './engine';
import type { RecoveryStore } from './recovery';

export class TripSession {
  private readonly location = new ForegroundLocation(issue => this.interrupt(issue));
  private engine = new TrackingEngine(this.location, () => this.update());
  private store?: RecoveryStore;
  private id?: string;
  private generation = 0;
  private issue?: Issue;
  private speed?: number;
  private busy = false;
  private paused = false;
  private finished = false;
  private failed = false;
  private suspended = false;

  constructor(private readonly changed: () => void) {}

  initialize(open: () => RecoveryStore) {
    try {
      this.store = open();
      const checkpoint = this.store.load();
      if (checkpoint) {
        this.id = checkpoint.sessionId;
        this.engine.restore(this.id, checkpoint);
      }
    } catch {
      this.failed = true;
      this.issue = 'storage';
    }
    this.changed();
  }

  get view() {
    return {
      active: !!this.id, running: this.engine.state === 'recording', paused: this.paused,
      finished: this.finished, issue: this.issue, busy: this.busy,
      approximate: this.location.approximate, speed: this.speed,
      meters: this.engine.totalMeters, elapsedMs: this.engine.elapsedMs,
    };
  }

  async start() {
    if (this.busy || this.failed || this.suspended || !this.store || this.engine.state === 'recording') return;
    if (this.engine.state === 'stopped') {
      this.engine = new TrackingEngine(this.location, () => this.update());
      this.finished = false;
    }
    const generation = ++this.generation;
    this.busy = true;
    this.changed();
    let authorized = false;
    try {
      const issue = await this.location.authorize(!this.id);
      if (generation !== this.generation || this.suspended) return;
      this.issue = issue;
      if (issue) return;
      authorized = true;
      if (!this.id) {
        const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
        this.store.save(this.engine.checkpoint(id, true)!);
        this.id = id;
        this.engine.start();
      } else {
        this.engine.resume();
      }
      this.paused = false;
    } catch {
      if (generation === this.generation) this.issue = authorized ? 'storage' : 'signal';
    } finally {
      if (generation === this.generation) {
        this.busy = false;
        this.changed();
      }
    }
  }

  setForeground(active: boolean) {
    this.suspended = !active;
    if (!active && this.id) this.interrupt('background');
  }

  private update() {
    const decision = this.engine.decisions.at(-1)!;
    if (decision.quality === 'duplicate' || decision.quality === 'reversed') return;
    const sample = this.engine.rawSamples.at(-1)!.reading.sample;
    this.speed = decision.quality === 'jump' || decision.quality === 'uncertain' ||
      sample.speed === null || sample.speed > 55 ? undefined : Math.round(sample.speed * 3.6);
    try {
      this.store!.save(this.engine.checkpoint(this.id!)!);
      this.changed();
    } catch {
      this.interrupt('storage');
    }
  }

  interrupt(issue?: Issue) {
    this.generation++;
    this.busy = false;
    if (this.id && (this.engine.state === 'recording' || issue)) {
      this.engine.interrupt();
      this.speed = undefined;
      this.issue = issue;
      this.paused = !issue;
    }
    this.changed();
  }

  end(finish: boolean) {
    if (!this.id || this.busy) return false;
    this.interrupt();
    try {
      this.store!.clear(this.id);
    } catch {
      this.interrupt('storage');
      return false;
    }
    this.engine.stop();
    this.id = undefined;
    this.finished = finish;
    this.issue = undefined;
    this.changed();
    return true;
  }
}
