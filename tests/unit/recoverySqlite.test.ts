import { openRecovery } from '../../src/core/tracking/sqlite';
import type { Checkpoint } from '../../src/core/tracking/recovery';

jest.mock('expo-sqlite', () => {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(':memory:');
  return {
    openDatabaseSync: () => ({
      execSync: (sql: string) => db.exec(sql),
      getFirstSync: (sql: string) => db.prepare(sql).get(),
      runSync: (sql: string, ...args: unknown[]) => db.prepare(sql).run(...args),
    }),
  };
});

test('SQLite rejects stale writes and wrong-session deletion, without replacing the valid row', () => {
  const store = openRecovery();
  const point: Checkpoint = {
    source: 'gps', sessionId: 'trip-1', nextSequence: 2, lastTime: 2000,
    lastAccepted: undefined, segment: 1, totalMeters: 12, elapsedMs: 1000,
  };
  store.save(point);
  expect(() => store.save(point)).toThrow('Stale checkpoint');
  expect(() => store.save({ ...point, sessionId: 'trip-2', nextSequence: 3 })).toThrow();
  expect(() => store.clear('trip-2')).toThrow();
  expect(openRecovery().load()).toEqual(point);
  store.save({ ...point, nextSequence: 3, totalMeters: 25 });
  expect(store.load()?.totalMeters).toBe(25);
  store.clear(point.sessionId);
  expect(openRecovery().load()).toBeUndefined();
});
