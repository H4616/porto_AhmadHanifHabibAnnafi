import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

describe('Health, Security & Config', () => {
  const tempDirs = [];

  async function createTestApp(envOverrides = {}) {
    const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-health-'));
    tempDirs.push(storageDir);
    const app = createApp({
      env: loadEnv({
        nodeEnv: 'test',
        corsOrigin: 'http://localhost:5173,http://127.0.0.1:5173',
        storageDir,
        ...envOverrides,
      }),
    });
    return app;
  }

  afterEach(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('GET /api/health returns 200 with service status and standard envelope', async () => {
    const app = await createTestApp();
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.service, 'portfolio-api');
    assert.equal(res.body.data.version, '1.0.0');
    assert.equal(typeof res.body.data.uptimeSeconds, 'number');
    assert.ok(res.body.data.uptimeSeconds >= 0);
    assert.equal(res.body.data.storageReady, true);
    assert.equal(res.body.data.storageMode, 'local-fs');
    assert.equal(res.body.data.runtime, 'node-server');
    assert.ok(!Number.isNaN(Date.parse(res.body.meta?.timestamp)));
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
  });

  it('allows whitelisted CORS origin and never emits wildcard *', async () => {
    const app = await createTestApp();

    const allowedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    assert.equal(allowedRes.status, 200);
    assert.equal(allowedRes.headers['access-control-allow-origin'], 'http://localhost:5173');

    const preflightRes = await request(app)
      .options('/api/contact')
      .set('Origin', 'http://127.0.0.1:5173')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type, X-Session-Id');
    assert.equal(preflightRes.status, 204);
    assert.equal(preflightRes.headers['access-control-allow-origin'], 'http://127.0.0.1:5173');
    assert.match(preflightRes.headers['access-control-allow-methods'] || '', /POST/);
    assert.match(preflightRes.headers['access-control-allow-headers'] || '', /X-Session-Id/i);

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example.com');
    assert.equal(blockedRes.headers['access-control-allow-origin'], undefined);
  });

  it('rejects wildcard CORS_ORIGIN when NODE_ENV is production', () => {
    assert.throws(
      () => loadEnv({ nodeEnv: 'production', corsOrigin: '*' }),
      /CORS_ORIGIN/i
    );
  });

  it('returns standard NOT_FOUND envelope for unknown routes', async () => {
    const app = await createTestApp();
    const res = await request(app).get('/api/does-not-exist');

    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'NOT_FOUND');
    assert.equal(typeof res.body.error.message, 'string');
    assert.ok(Array.isArray(res.body.error.details));
  });
});
