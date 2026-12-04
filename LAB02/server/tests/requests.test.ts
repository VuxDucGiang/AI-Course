import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Request" (
      "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "title" TEXT NOT NULL,
      "room" TEXT NOT NULL,
      "description" TEXT NOT NULL DEFAULT '',
      "status" TEXT NOT NULL DEFAULT 'open',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    );
  `);
});

beforeEach(async () => {
  await prisma.request.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('DormFix API (/api/requests)', () => {
  it('GET /api/health returns ok: true', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('POST /api/requests returns 400 when title is empty', async () => {
    const res = await request(app).post('/api/requests').send({ title: '   ', room: 'A-101' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  it('POST /api/requests returns 400 when room is empty', async () => {
    const res = await request(app).post('/api/requests').send({ title: 'Broken fan', room: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/room/i);
  });

  it('POST /api/requests creates a request with status open', async () => {
    const res = await request(app)
      .post('/api/requests')
      .send({ title: 'Broken fan', room: 'A-101', description: 'Makes loud noise' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      title: 'Broken fan',
      room: 'A-101',
      status: 'open',
    });
  });

  it('GET /api/requests lists requests and filters by status', async () => {
    const created = await request(app)
      .post('/api/requests')
      .send({ title: 'AC leak', room: 'B-202' });

    await request(app)
      .put(`/api/requests/${created.body.id}`)
      .send({ status: 'in_progress' });

    const allRes = await request(app).get('/api/requests');
    expect(allRes.status).toBe(200);
    expect(allRes.body).toHaveLength(1);

    const openRes = await request(app).get('/api/requests?status=open');
    expect(openRes.status).toBe(200);
    expect(openRes.body).toHaveLength(0);

    const invalidRes = await request(app).get('/api/requests?status=unknown');
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error).toMatch(/status/i);
  });

  it('PUT /api/requests/:id returns 404 for missing id', async () => {
    const res = await request(app).put('/api/requests/99999').send({ status: 'resolved' });
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it('DELETE /api/requests/:id deletes an existing request and returns 404 afterwards', async () => {
    const created = await request(app)
      .post('/api/requests')
      .send({ title: 'Door lock', room: 'C-303' });

    const delRes = await request(app).delete(`/api/requests/${created.body.id}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body).toEqual({ deleted: true, id: created.body.id });

    const getRes = await request(app).get(`/api/requests/${created.body.id}`);
    expect(getRes.status).toBe(404);
  });

  it('GET /api/requests/stats returns counts by status', async () => {
    await request(app).post('/api/requests').send({ title: 'Light 1', room: 'A-101' });
    const r2 = await request(app).post('/api/requests').send({ title: 'Light 2', room: 'A-102' });
    await request(app).put(`/api/requests/${r2.body.id}`).send({ status: 'resolved' });

    const statsRes = await request(app).get('/api/requests/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body).toEqual({
      total: 2,
      open: 1,
      in_progress: 0,
      resolved: 1,
    });
  });
});
