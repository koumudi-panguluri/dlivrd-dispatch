import request from 'supertest';
import { createApp } from './app';

describe('API', () => {
  it('assigns a pending order and marks the driver busy', async () => {
    const app = createApp();
    const res = await request(app).post('/api/assign').send({ orderId: 'ORD-1004', driverId: 'DRV-2' });
    expect(res.status).toBe(200);
    expect(res.body.order.status).toBe('assigned');
    expect(res.body.driver.status).toBe('busy');
    const again = await request(app).post('/api/assign').send({ orderId: 'ORD-1004', driverId: 'DRV-3' });
    expect(again.status).toBe(409);
  });

  it('optimizes a driver route without making it longer', async () => {
    const res = await request(createApp()).post('/api/route/optimize').send({ driverId: 'DRV-1' });
    expect(res.status).toBe(200);
    expect(res.body.optimized).toHaveLength(6);
    expect(res.body.afterKm).toBeLessThanOrEqual(res.body.beforeKm);
  });
});
