# RoadMind GPS sample contract

One raw location sample per trip point. Use the capture time and source supplied by the producer. See [database design](database-design.md).

| Field | Unit or type | Nullable | Validation |
|---|---|---|---|
| latitude | WGS84 decimal degrees | No | -90 to 90 inclusive |
| longitude | WGS84 decimal degrees | No | -180 to 180 inclusive |
| captured_at | UTC milliseconds since Unix epoch | No | Non-negative integer |
| speed | m/s | Yes | At least 0 |
| heading | Degrees clockwise from true north | Yes | 0 inclusive to 360 exclusive |
| accuracy | Horizontal uncertainty radius in metres | Yes | Greater than 0 |
| altitude | Metres above the WGS84 ellipsoid | Yes | Negative values allowed. Use null if the reference is unknown. |
| source | Text | No | One of gps, mock, replay |

All numeric values must be finite. Use null for unavailable optional measurements. Zero speed means stationary and zero heading means north. Reject invalid required values and flag invalid optional measurements as unknown. Preserve source labels and raw coordinates. Store road matching separately.

For storage, attach the existing trip_id and a unique non-negative integer seq within that trip. Replay in sequence order using the original capture times.
