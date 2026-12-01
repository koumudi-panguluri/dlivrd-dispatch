import { haversine, nearestNeighbor, routeDistance } from './routing';
import { Stop } from './types';

describe('haversine', () => {
  it('is zero for the same point', () => {
    expect(haversine({ lat: 36.16, lng: -86.78 }, { lat: 36.16, lng: -86.78 })).toBe(0);
  });

  it('matches a known distance (Nashville → Atlanta ≈ 346 km)', () => {
    const d = haversine({ lat: 36.1627, lng: -86.7816 }, { lat: 33.749, lng: -84.388 });
    expect(d).toBeGreaterThan(340);
    expect(d).toBeLessThan(352);
  });
});

describe('nearestNeighbor', () => {
  const start = { lat: 0, lng: 0 };

  it('visits the closest unvisited stop each time', () => {
    const stops: Stop[] = [
      { id: 'far', lat: 0, lng: 3 },
      { id: 'near', lat: 0, lng: 1 },
      { id: 'mid', lat: 0, lng: 2 },
    ];
    expect(nearestNeighbor(start, stops).map((s) => s.id)).toEqual(['near', 'mid', 'far']);
  });

  it('never produces a longer route than the input order on a line', () => {
    const stops: Stop[] = [
      { id: 'a', lat: 0, lng: 4 },
      { id: 'b', lat: 0, lng: 1 },
      { id: 'c', lat: 0, lng: 3 },
      { id: 'd', lat: 0, lng: 2 },
    ];
    const optimized = nearestNeighbor(start, stops);
    expect(routeDistance(start, optimized)).toBeLessThan(routeDistance(start, stops));
  });

  it('keeps a dropoff after its pickup even when the dropoff is closer', () => {
    const stops: Stop[] = [
      { id: 'p', lat: 0, lng: 2 },
      { id: 'd', lat: 0, lng: 1, after: 'p' },
    ];
    expect(nearestNeighbor(start, stops).map((s) => s.id)).toEqual(['p', 'd']);
  });

  it('handles an empty list and does not mutate its input', () => {
    expect(nearestNeighbor(start, [])).toEqual([]);
    const stops: Stop[] = [{ id: 'x', lat: 0, lng: 2 }, { id: 'y', lat: 0, lng: 1 }];
    nearestNeighbor(start, stops);
    expect(stops.map((s) => s.id)).toEqual(['x', 'y']);
  });
});
