import cors from 'cors';
import express from 'express';
import { nearestNeighbor, routeDistance } from './routing';
import { seedDrivers, seedOrders } from './seed';
import { Driver, Order, Stop } from './types';

const MAX_ORDERS_PER_DRIVER = 4;

export function createApp() {
  let orders: Order[] = seedOrders();
  let drivers: Driver[] = seedDrivers();

  const app = express();
  app.use(cors());
  app.use(express.json());

  const activeOrdersFor = (driverId: string) =>
    orders.filter((o) => o.driverId === driverId && o.status === 'assigned');

  /** Pickup + dropoff stops for a driver's active orders; dropoff must follow pickup. */
  const stopsFor = (driverId: string): Stop[] =>
    activeOrdersFor(driverId).flatMap((o) => [
      { id: `${o.id}:pickup`, orderId: o.id, kind: 'pickup', lat: o.pickup.lat, lng: o.pickup.lng },
      { id: `${o.id}:dropoff`, orderId: o.id, kind: 'dropoff', lat: o.dropoff.lat, lng: o.dropoff.lng, after: `${o.id}:pickup` },
    ]);

  const refreshDriverStatus = (driver: Driver) => {
    driver.status = activeOrdersFor(driver.id).length > 0 ? 'busy' : 'available';
  };

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.get('/api/orders', (_req, res) => res.json(orders));
  app.get('/api/drivers', (_req, res) => res.json(drivers));

  app.post('/api/assign', (req, res) => {
    const { orderId, driverId } = req.body ?? {};
    const order = orders.find((o) => o.id === orderId);
    const driver = drivers.find((d) => d.id === driverId);
    if (!order || !driver) return res.status(404).json({ error: 'Order or driver not found' });
    if (order.status !== 'pending') return res.status(409).json({ error: `Order is already ${order.status}` });
    if (activeOrdersFor(driver.id).length >= MAX_ORDERS_PER_DRIVER)
      return res.status(409).json({ error: `${driver.name} is at capacity` });

    order.status = 'assigned';
    order.driverId = driver.id;
    driver.status = 'busy';
    driver.route = null; // new stops invalidate any optimized route
    res.json({ order, driver });
  });

  app.post('/api/deliver', (req, res) => {
    const order = orders.find((o) => o.id === req.body?.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'assigned') return res.status(409).json({ error: 'Only assigned orders can be delivered' });
    order.status = 'delivered';
    const driver = drivers.find((d) => d.id === order.driverId)!;
    driver.location = { lat: order.dropoff.lat, lng: order.dropoff.lng };
    driver.route = null;
    refreshDriverStatus(driver);
    res.json({ order, driver });
  });

  app.post('/api/route/optimize', (req, res) => {
    const { driverId, stops: bodyStops } = req.body ?? {};
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return res.status(404).json({ error: 'Driver not found' });

    // Callers may pass their own stops; otherwise use the driver's active orders.
    const stops: Stop[] = Array.isArray(bodyStops) ? bodyStops : stopsFor(driver.id);
    if (stops.length === 0) return res.status(400).json({ error: 'Driver has no stops to optimize' });

    const optimized = nearestNeighbor(driver.location, stops);
    const beforeKm = routeDistance(driver.location, stops);
    const afterKm = routeDistance(driver.location, optimized);
    if (!Array.isArray(bodyStops)) driver.route = optimized.map((s) => s.id);

    res.json({ driverId, original: stops, optimized, beforeKm, afterKm });
  });

  app.post('/api/reset', (_req, res) => {
    orders = seedOrders();
    drivers = seedDrivers();
    res.json({ ok: true });
  });

  return app;
}
