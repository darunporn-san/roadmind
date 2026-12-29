import { sampleTrips } from '@/shared/coreFixtures';
import { expenses, expenseFor, fuelCost, roads, routeTrips, routes } from '@/shared/intelligence/fixtures';

describe('road intelligence mock data', () => {
  it('uses the vehicle settings and adds tolls once per trip', () => {
    const today = expenses(2);
    expect(today.fuel).toBeCloseTo(34 / 12.2 * 35);
    expect(today.total).toBeCloseTo(34 / 12.2 * 35 + 40);
    expect(expenseFor(sampleTrips[0]!).status).toBe('estimated');
    expect(fuelCost(100)).toBeCloseTo(286.89);
    const monthly = expenses(0);
    expect(monthly.total).toBeCloseTo(428.5 / 12.2 * 35 + 80);
    expect(monthly.weeks.reduce((a, b) => a + b, 0)).toBeCloseTo(monthly.total);
    expect(expenses(1).trips.map(trip => trip.day)).toEqual([29, 28, 28, 24, 23]);
  });

  it('keeps each segment and each route variant identifiable', () => {
    expect(new Set(roads.map(road => road.segment.id)).size).toBe(38);
    expect(routes.filter(route => route.destination.id === 'work')).toHaveLength(2);
    expect(routes.find(route => route.destination.id === 'home')?.direction).toBe('return');
    expect(new Set(routeTrips.map(link => link.tripId)).size).toBe(sampleTrips.length);
  });
});
