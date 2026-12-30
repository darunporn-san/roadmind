import type { ActiveCheckpoint } from './engine';

export type Checkpoint = ActiveCheckpoint<'gps'>;
export interface RecoveryStore {
  load(): Checkpoint | undefined;
  save(point: Checkpoint): void;
  clear(id: string): void;
}

export function encode(point: Checkpoint) {
  // A resumed segment starts with a fresh anchor. No coordinates are needed on disk.
  const { sessionId, nextSequence, lastTime, segment, totalMeters, elapsedMs } = point;
  return JSON.stringify({ version: 1, sessionId, nextSequence, lastTime, segment, totalMeters, elapsedMs });
}

export function decode(payload: string): Checkpoint {
  const { version, sessionId, nextSequence, lastTime, segment, totalMeters, elapsedMs } = JSON.parse(payload);
  if (version !== 1 || typeof sessionId !== 'string' || !/^[a-z0-9-]{1,64}$/.test(sessionId) ||
    ![nextSequence, segment, elapsedMs].every(n => Number.isSafeInteger(n) && n >= 0) ||
    segment > nextSequence || !Number.isFinite(totalMeters) || totalMeters < 0 ||
    (nextSequence === 0 ? lastTime !== undefined || totalMeters !== 0 || elapsedMs !== 0 :
      !Number.isSafeInteger(lastTime) || lastTime < 0)) {
    throw new Error('Invalid active trip');
  }
  return { source: 'gps', sessionId, nextSequence, lastTime, segment, totalMeters, elapsedMs, lastAccepted: undefined };
}
