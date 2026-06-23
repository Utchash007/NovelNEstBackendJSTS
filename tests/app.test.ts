import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Express Application API Tests', () => {
  it('GET /api/health should return 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, message: 'OK' });
  });

  it('GET /api/invalid-route should return 404', async () => {
    const res = await request(app).get('/api/invalid-route');
    expect(res.status).toBe(404);
  });
});
