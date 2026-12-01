import { Driver, Optimization, Order } from './types';

const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, body === undefined
    ? undefined
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  orders: () => call<Order[]>('/api/orders'),
  drivers: () => call<Driver[]>('/api/drivers'),
  assign: (orderId: string, driverId: string) => call('/api/assign', { orderId, driverId }),
  deliver: (orderId: string) => call('/api/deliver', { orderId }),
  optimize: (driverId: string) => call<Optimization>('/api/route/optimize', { driverId }),
  reset: () => call('/api/reset', {}),
};
