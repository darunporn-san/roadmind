# RoadMind GPS simulation test matrix

Use mock samples with UTC capture times in milliseconds, speed in m/s and horizontal accuracy in metres. Preserve raw coordinates and source labels.

| Scenario | Input | Expected result |
|---|---|---|
| Normal driving | Accurate points along a known route at steady speed | Distance and duration match the simulated journey within tolerance. Replay follows capture order. |
| Traffic | Repeated slowdowns, short stops and restarts | One continuous trip. Elapsed time includes stops. Stationary drift adds no meaningful distance. |
| Highway | Sustained high speed beside a frontage road | Retain valid movement. Leave ambiguous points unmatched. |
| U-turn | Reverse direction and retrace the same road | Record separate directional visits and count both legs. |
| Wrong turn | Leave the planned route at a junction | The driven route follows the detour. The saved plan stays intact. |
| Stationary | Zero speed with small coordinate jitter | No road visits or meaningful distance from jitter. Elapsed time continues. |
| GPS loss | Samples stop and resume at a different location | Replay shows the gap. No inferred path or visits across it. Resume the same trip. |
| Inaccurate GPS | Accuracy radii span parallel roads, then shrink | Preserve uncertain samples. Only reliable matches contribute to familiarity. |
| Duplicate points | Repeat coordinates and capture time | No double-counted distance, duration or visits. Replay handles zero time separation. |
| GPS jumps | One implausibly distant point followed by a return | Flag the outlier and exclude the spike from distance, speed statistics and visits. |
| Interrupted trip | End the app process while recording, then reopen | Recover committed samples and mark the trip interrupted. No duplicate trip or invented continuation. |

**Approved for synthetic traces** — Requested cadence 1 s. Split above 10 s, flag uncertainty above 50 m and implied speed above 55 m/s. The exact limits are inclusive. A repeated timestamp contributes zero. Zero-speed jitter within 5 m adds no distance. Constant-speed distance error must stay within the larger of 5 m and 2%. Live cadence and stale-age policy require separate confirmation.
