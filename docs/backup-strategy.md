# RoadMind local backup and restore

Preliminary strategy for the [database design](database-design.md). Keep one app-private SQLite database. Export and import are manual and offline. No backend, automatic uploads or paid cloud services.

## Manual export

The user chooses a local destination. Warn that the backup contains precise location history. Capture a consistent SQLite snapshot including committed WAL changes. Copying the main database file alone can omit recent transactions.

Include trips, raw points and source labels, plans, places, expenses, settings, derived records and migration history. Write to a temporary file, validate it, then publish the finished backup. Preserve prior backups if export fails.

## Backup version

Use a proposed format version 1 with a manifest containing the format version, SQLite schema version, UTC creation time, payload size and SHA-256 checksum. Track format and schema versions independently. The checksum detects corruption but cannot authenticate the sender.

## Manual import and validation

1. Select a local file and stage it privately. Reject unsupported formats, incomplete files, size or checksum mismatches and newer schemas.
2. Check SQLite integrity, foreign keys, expected tables, migration history and required values. Verify trip point ordering keys and segment references.
3. For an older supported schema, apply ordered forward migrations to the staged copy only. Check applied versions and checksums against schema_migrations. Use transactions and repeat validation afterward. Preserve raw samples and rebuild incompatible derived records.
4. Show the backup date, trip count and proposed changes. Require confirmation and a verified recovery copy before replacing any data. Defer import during active recording.

## Recovery

Keep the original database until the restored copy opens and passes validation. Close database connections before replacement and keep WAL state consistent. If import fails or is interrupted, retain or restore the last verified database. On restart, mark unfinished trips as interrupted and recover committed samples without inventing missing movement.

**TBD** — Backup encryption and key recovery, retention, file format, and merge versus replace. Until a merge policy is approved, propose whole-database replacement only.
