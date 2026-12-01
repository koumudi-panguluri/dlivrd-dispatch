import { haversine } from './geo';
import { Driver, LatLng, Order, Stop } from './types';

/** A driver's stops in the order they'll drive them: optimized route if set, else order-by-order. */
export function driverStops(driver: Driver, orders: Order[]): Stop[] {
  const stops: Stop[] = orders
    .filter((o) => o.driverId === driver.id && o.status === 'assigned')
    .flatMap((o) => [
      { id: `${o.id}:pickup`, orderId: o.id, kind: 'pickup' as const, lat: o.pickup.lat, lng: o.pickup.lng },
      { id: `${o.id}:dropoff`, orderId: o.id, kind: 'dropoff' as const, lat: o.dropoff.lat, lng: o.dropoff.lng },
    ]);
  if (!driver.route) return stops;
  const byId = new Map(stops.map((s) => [s.id, s]));
  return driver.route.map((id) => byId.get(id)).filter((s): s is Stop => !!s);
}

export function pathKm(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += haversine(points[i - 1], points[i]);
  return total;
}
