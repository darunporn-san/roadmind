import { openDatabaseSync } from 'expo-sqlite';
import { decode, encode, type RecoveryStore } from './recovery';

export function openRecovery(): RecoveryStore {
  const db = openDatabaseSync('active-trip.db', { useNewConnection: true });
  db.execSync(`
    PRAGMA journal_mode = DELETE;
    PRAGMA synchronous = FULL;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS active (
      slot INTEGER PRIMARY KEY CHECK(slot = 1),
      session TEXT NOT NULL, sequence INTEGER NOT NULL, payload TEXT NOT NULL
    );
  `);
  return {
    load() {
      const row = db.getFirstSync<{ session: string; sequence: number; payload: string }>('SELECT * FROM active');
      if (!row) return;
      const point = decode(row.payload);
      if (row.session !== point.sessionId || row.sequence !== point.nextSequence) throw Error('Invalid trip row');
      return point;
    },
    save(point) {
      const result = db.runSync(`
        INSERT INTO active VALUES (1, ?, ?, ?)
        ON CONFLICT(slot) DO UPDATE SET sequence = excluded.sequence, payload = excluded.payload
        WHERE active.session = excluded.session AND active.sequence < excluded.sequence
      `, point.sessionId, point.nextSequence, encode(point));
      if (!result.changes) throw Error('Stale checkpoint');
    },
    clear(id) {
      if (!db.runSync('DELETE FROM active WHERE session = ?', id).changes) throw Error('Missing active trip');
    },
  };
}
