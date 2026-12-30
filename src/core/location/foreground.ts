import * as Location from 'expo-location';
import { limits } from '../tracking/engine';
import { normalize } from './sample';

export type Issue = 'denied' | 'blocked' | 'disabled' | 'signal' | 'storage' | 'background';
export class ForegroundLocation {
  readonly source = 'gps' as const;
  private generation = 0;
  private pending = Promise.resolve();
  private subscription?: Location.LocationSubscription;
  private timer?: ReturnType<typeof setTimeout>;
  approximate = false;

  constructor(private readonly interrupted: (issue: Issue) => void) {}

  async authorize(request: boolean): Promise<Issue | undefined> {
    const permission = request ? await Location.requestForegroundPermissionsAsync() :
      await Location.getForegroundPermissionsAsync();
    if (!permission.granted) return permission.canAskAgain ? 'denied' : 'blocked';
    this.approximate = permission.android?.accuracy === 'coarse';
    if (!await Location.hasServicesEnabledAsync()) return 'disabled';
  }

  start(emit: (raw: unknown) => void) {
    this.stop();
    this.emit = emit;
    const generation = this.generation;
    const current = () => generation === this.generation;
    const fail = () => { if (current()) this.interrupted('signal'); };
    const arm = () => {
      clearTimeout(this.timer);
      this.timer = setTimeout(fail, limits.gapMs);
    };
    this.pending = this.pending.then(async () => {
      if (!current()) return;
      const subscription = await Location.watchPositionAsync({
        accuracy: Location.Accuracy.High, timeInterval: 1000, distanceInterval: 0,
        mayShowUserSettingsDialog: false,
      }, ({ coords, timestamp }) => {
        if (!current() || Date.now() - timestamp > limits.gapMs) return;
        const raw = { ...coords, source: this.source, captured_at: Math.trunc(timestamp) };
        try {
          normalize(raw);
        } catch {
          return;
        }
        arm();
        emit(raw);
      }, fail);
      if (!current()) subscription.remove();
      else {
        this.subscription = subscription;
        if (!this.timer) arm();
      }
    }).catch(fail);
  }

  stop() {
    this.generation++;
    this.emit = undefined;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.subscription?.remove();
    this.subscription = undefined;
  }

  private emit?: (raw: unknown) => void;
  pause() {
    const emit = this.emit;
    this.stop();
    this.emit = emit;
  }
  resume() {
    if (this.emit) this.start(this.emit);
  }
}
