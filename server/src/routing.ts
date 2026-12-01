import { LatLng, Stop } from './types';

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance between two lat/lng points, in kilometres. */
export function haversine(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Total length of a path that starts at `start` and visits `stops` in order. */
export function routeDistance(start: LatLng, stops: LatLng[]): number {
  let total = 0;
  let current = start;
  for (const stop of stops) {
    total += haversine(current, stop);
    current = stop;
  }
  return total;
}

/**
 * Greedy nearest-neighbour routing: from the current point, always go to the
 * closest unvisited stop next. A stop with `after` is only eligible once that
 * stop has been visited, so a dropoff never comes before its pickup.
 */
export function nearestNeighbor<T extends Stop>(start: LatLng, stops: T[]): T[] {
  const remaining = [...stops];
  const visited = new Set<string>();
  const ids = new Set(stops.map((s) => s.id));
  const ordered: T[] = [];
  let current: LatLng = start;

  while (remaining.length > 0) {
    let bestIdx = -1;
    let bestDist = Infinity;
    remaining.forEach((stop, i) => {
      const blocked = stop.after !== undefined && ids.has(stop.after) && !visited.has(stop.after);
      if (blocked) return;
      const d = haversine(current, stop);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });
    if (bestIdx === -1) throw new Error('Stop constraints contain a cycle');
    const [next] = remaining.splice(bestIdx, 1);
    ordered.push(next);
    visited.add(next.id);
    current = next;
  }
  return ordered;
}
