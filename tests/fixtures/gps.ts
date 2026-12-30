const start = {
  source: 'mock', captured_at: 1700000000000, latitude: 13, longitude: 100,
  accuracy: 4, speed: 0, heading: 0,
};

function point(seconds: number, north: number, speed = 11, east = 0) {
  return {
    ...start, captured_at: start.captured_at + seconds * 1000,
    latitude: start.latitude + north, longitude: start.longitude + east, speed,
  };
}

const moving = point(1, 0.0001);
export const scenarios = {
  city: [start, moving, point(2, 0.0002)],
  traffic: [start, moving, point(2, 0.0001, 0), point(3, 0.0001, 0), point(4, 0.0002)],
  highway: [start, point(1, 0.0003, 33), point(2, 0.0006, 33)],
  frontage: [start, point(1, 0.0001, 11, 0.0001), point(2, 0.0002, 11, 0.0001)],
  elevated: [start, { ...moving, altitude: 15 }, { ...point(2, 0.0002), altitude: 15 }],
  turn: [start, moving, { ...point(2, 0), heading: 180 }],
  detour: [start, moving, { ...point(2, 0.0001, 11, 0.0001), heading: 90 }],
  stationary: [start, point(1, 0.000001, 0), point(2, -0.000001, 0)],
  loss: [start, moving, point(90, 0.008)],
  inaccurate: [start, { ...moving, accuracy: 80 }, point(2, 0.0002)],
  duplicate: [start, moving, moving],
  jump: [start, moving, point(2, 1), point(3, 0.0003)],
  long: Array.from({ length: 3601 }, (_, i) => point(i, i * 0.0003, 33)),
};
