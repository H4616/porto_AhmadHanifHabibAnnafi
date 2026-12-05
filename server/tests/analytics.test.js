import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createAnalyticsRateLimiter } from '../src/middleware/rateLimiter.js';

describe('Analytics Endpoints', () => {
  const tempDirs = [];

  async function createTestApp() {
    const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-analytics-'));
    tempDirs.push(storageDir);
    return {
      storageDir,
      app: createApp({
        env: loadEnv({
          nodeEnv: 'test',
          corsOrigin: 'http://localhost:5173',
          storageDir,
        }),
      }),
    };
  }

  afterEach(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('GET /api/analytics/summary returns zeroed baseline metrics initially', async () => {
    const { app } = await createTestApp();
    const res = await request(app).get('/api/analytics/summary');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data, {
      totalViews: 0,
      uniqueSessions: 0,
      sectionEngagement: {},
      topProjects: [],
      modeUsage: { interactive3D: 0, reduced2D: 0 },
      totalMessages: 0,
    });
  });

  it('POST /api/analytics/events records events and aggregates summary without exposing contact PII', async () => {
    const { app } = await createTestApp();

    await request(app).post('/api/contact').send({
      name: 'Secret Recruiter',
      email: 'recruiter@secret.example.com',
      subject: 'Interview Opportunity',
      company: 'Secret Corp',
      inquiryType: 'hiring',
      message: 'We would love to invite you for an interview next week.',
    }).expect(201);

    const events = [
      { sessionId: 'sess-1', eventType: 'page_view', target: '/', metadata: { mode: '3d' } },
      { sessionId: 'sess-1', eventType: 'section_view', target: 'projects' },
      { sessionId: 'sess-1', eventType: 'domain_focus', target: 'ai-ml' },
      { sessionId: 'sess-1', eventType: 'domain_focus', target: 'software-dev' },
      { sessionId: 'sess-1', eventType: 'domain_focus', target: 'nodejs' },
      { sessionId: 'sess-1', eventType: 'domain_focus', target: 'react' },
      { sessionId: 'sess-1', eventType: 'project_select', target: 'nawasena-avsec-ecosystem', metadata: { category: 'fullstack' } },
      { sessionId: 'sess-2', eventType: 'page_view', target: '/', metadata: { mode: '2d' } },
      { sessionId: 'sess-2', eventType: 'project_select', target: 'nawasena-avsec-ecosystem', metadata: { category: 'fullstack' } },
      { sessionId: 'sess-2', eventType: 'project_select', target: 'safire-arff-yia', metadata: { category: 'fullstack' } },
      { sessionId: 'sess-2', eventType: 'project_select', target: 'yia-care-complaints', metadata: { category: 'fullstack' } },
      { sessionId: 'sess-2', eventType: '3d_toggle', target: 'canvas', metadata: { mode: '3d' } },
    ];

    for (const payload of events) {
      const postRes = await request(app).post('/api/analytics/events').send(payload);
      assert.equal(postRes.status, 201);
      assert.equal(postRes.body.success, true);
      assert.equal(postRes.body.data.eventType, payload.eventType);
    }

    const summaryRes = await request(app).get('/api/analytics/summary');
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.data.totalViews, 2);
    assert.equal(summaryRes.body.data.uniqueSessions, 2);
    assert.equal(summaryRes.body.data.sectionEngagement.projects, 1);
    assert.equal(summaryRes.body.data.topProjects[0].slug, 'nawasena-avsec-ecosystem');
    assert.equal(summaryRes.body.data.topProjects[0].count, 2);
    assert.equal(summaryRes.body.data.topProjects[1].slug, 'safire-arff-yia');
    assert.equal(summaryRes.body.data.topProjects[1].count, 1);
    assert.equal(summaryRes.body.data.topProjects[2].slug, 'yia-care-complaints');
    assert.equal(summaryRes.body.data.topProjects[2].count, 1);
    assert.deepEqual(summaryRes.body.data.modeUsage, { interactive3D: 2, reduced2D: 1 });
    assert.equal(summaryRes.body.data.totalMessages, 1);

    const serialized = JSON.stringify(summaryRes.body);
    assert.doesNotMatch(serialized, /Secret Recruiter/);
    assert.doesNotMatch(serialized, /recruiter@secret\.example\.com/);
    assert.doesNotMatch(serialized, /Interview Opportunity/);
    assert.doesNotMatch(serialized, /Secret Corp/);
  });

  it('POST /api/analytics/events rejects invalid payloads with 400 VALIDATION_ERROR', async () => {
    const { app } = await createTestApp();

    const invalidPayloads = [
      {},
      { sessionId: '', eventType: 'page_view', target: '/' },
      { sessionId: 's1', eventType: 'unknown_event', target: '/' },
      { sessionId: 's1', eventType: 'page_view', target: 'x'.repeat(81) },
      { sessionId: 's1', eventType: '3d_toggle', target: 'canvas', metadata: { mode: 'vr' } },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app).post('/api/analytics/events').send(payload);
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'VALIDATION_ERROR');
      assert.ok(res.body.error.details.length >= 1);
    }
  });

  it('handles concurrent analytics writes safely without losing events', async () => {
    const { app } = await createTestApp();

    const requests = Array.from({ length: 10 }, (_, idx) =>
      request(app).post('/api/analytics/events').send({
        sessionId: `concurrent-${idx}`,
        eventType: 'page_view',
        target: '/',
        metadata: { mode: idx % 2 === 0 ? '3d' : '2d' },
      })
    );

    const responses = await Promise.all(requests);
    for (const res of responses) {
      assert.equal(res.status, 201);
    }

    const summaryRes = await request(app).get('/api/analytics/summary');
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.data.totalViews, 10);
    assert.equal(summaryRes.body.data.uniqueSessions, 10);
  });

  it('enforces rate limiter on POST /api/analytics/events with 429 RATE_LIMITED', async () => {
    const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-analytics-rl-'));
    tempDirs.push(storageDir);
    const app = createApp({
      env: loadEnv({
        nodeEnv: 'test',
        corsOrigin: 'http://localhost:5173',
        storageDir,
      }),
      analyticsRateLimiter: createAnalyticsRateLimiter({ windowMs: 60_000, limit: 2 }),
    });

    const payload = { sessionId: 'rl-sess', eventType: 'domain_focus', target: 'cloud' };
    await request(app).post('/api/analytics/events').send(payload).expect(201);
    await request(app).post('/api/analytics/events').send(payload).expect(201);

    const blocked = await request(app).post('/api/analytics/events').send(payload);
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal(blocked.body.error.code, 'RATE_LIMITED');
  });
});
