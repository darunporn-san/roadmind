# RoadMind SQLite data model — preliminary

Planning only. Phase 5 covers trip history and replay. Phase 6 derives road learning and frequent routes. Saved plans are a future integration boundary. See [architecture](architecture.md) and [requirements](requirements.md). Proposed names trip_points, trip_segments and settings correspond to gps_samples, trip_road_segments and app_settings in the architecture.

## Tables

All IDs are stable local UUIDs unless otherwise noted. Required fields exclude the primary key and include foreign keys unless marked optional. Times use UTC milliseconds, distances metres, speeds m/s, headings degrees and costs integer satang. Unknown values stay null. Indexes below are additional to primary keys.

| Table | Purpose | Primary key | Required fields | Foreign keys | Essential indexes |
|---|---|---|---|---|---|
| trips | Trip lifecycle, recovery and history | id | started_at, state, source, created_at, updated_at | saved_route_id → saved_routes.id (optional) | started_at, (state, started_at), saved_route_id |
| trip_points | Append-only raw GPS and labeled mock samples | (trip_id, seq) | captured_at, latitude, longitude, source | trip_id → trips.id | (trip_id, captured_at, seq) |
| trip_segments | Ordered driven geometry and matching decisions | (trip_id, ordinal) | first_seq, last_seq, geometry, distance_m, match_state, processing_version | trip_id → trips.id, (trip_id, first_seq) and (trip_id, last_seq) → trip_points, road_id → road_segments.id (optional) | (road_id, trip_id), (trip_id, first_seq) |
| road_segments | Stable road identity and map metadata | id | provider, provider_segment_id, geometry, metadata_version | None | UNIQUE (provider, provider_segment_id) |
| road_visits | One continuous traversal in a known direction | (trip_id, first_ordinal) | last_ordinal, direction, visited_at, distance_m, processing_version | (trip_id, first_ordinal) and (trip_id, last_ordinal) → trip_segments, road_id → road_segments.id | (road_id, direction, visited_at) |
| road_familiarity | Rebuildable directional learning totals | (road_id, direction) | visit_count, distance_m, last_visited_at, score, rule_version | road_id → road_segments.id | last_visited_at |
| frequent_routes | Learned directional route variants | id | origin_key, destination_key, variant_key, representative_geometry, processing_version | None | UNIQUE (origin_key, destination_key, variant_key) |
| frequent_route_trips | Link a completed drive to a learned variant | (route_id, trip_id) | matched_at, processing_version | route_id → frequent_routes.id, trip_id → trips.id | UNIQUE (trip_id) for one whole-trip assignment |
| saved_routes | Immutable planned route snapshots | id | origin, destination, ordered_waypoints, geometry, options, created_at | origin_place_id and destination_place_id → saved_places.id (optional) | created_at, origin_place_id, destination_place_id |
| saved_places | Local named destinations | id | label, latitude, longitude, created_at | None | label |
| trip_expenses | Itemized estimated and actual costs | id | category, basis, amount_satang, recorded_at | trip_id → trips.id | (trip_id, basis, category) |
| settings | Local preferences with typed values | key | value_type, value, updated_at | None | Primary key suffices |

## Storage and lifecycle

- **Capture and replay** — Atomically append sample batches and update trip state. Preserve source timestamps, optional accuracy, speed, heading and provider metadata. Store end time, distance, duration and processing version when available. Recover unfinished trips as interrupted. Replay by sequence using recorded time gaps, preserving pauses and distinguishing simulated sources.
- **Driven versus planned** — Render the actual route from ordered trip segments, including unmatched stretches. Keep confidence and direction separate from raw points. A saved plan retains its endpoint snapshots even if places change. A trip may diverge from its plan.
- **Learning** — Count contiguous reliable matches once per traversal. Split revisits and reversals. Keep uncertain matches out of familiarity scores. Ordered endpoints distinguish return trips. Separate variants by driven path. Rebuild derived records transactionally without rewriting raw samples.
- **Costs** — Store fuel and toll separately. Keep estimates distinct from actuals and flag partial totals when inputs are missing. Never treat an unknown charge as zero.
- **Local privacy** — One app-private database, foreign keys enabled, WAL where supported. Use asynchronous indexed queries. No automatic uploads or coordinate logging. Confirm deletion and update dependent aggregates in the same transaction.
- **Backup and restore** — User-initiated consistent snapshot including committed WAL data, schema version and source labels. Validate integrity, foreign keys and compatibility in staging. Preserve the original until restore succeeds. Rebuild incompatible derived data from retained inputs.
- **Migrations** — Track ordered versions, checksums and applied times in schema_migrations. Use forward-only transactions and keep applied migrations immutable. Test fresh creation, upgrades, interruption and preservation. Require approval and a tested backup before destructive changes.

**TBD** — Geometry encoding, provider identity changes, direction conventions, confidence thresholds, variant grouping and endpoint keys, familiarity formula, pause representation, retention, backup encryption and merge versus replace. Confirm whether trips can belong to multiple variants before finalizing the unique trip index.
