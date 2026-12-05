import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import defaultApp, { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createStorageService } from '../src/services/storageService.js';

const TESTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const SERVER_DIR = path.resolve(TESTS_DIR, '..');

describe('Vercel Serverless Compatibility', () => {
  const tempDirs = [];
  const savedEnvKeys = [
    'VERCEL',
    'VERCEL_ENV',
    'VERCEL_URL',
    'VERCEL_PROJECT_PRODUCTION_URL',
    'VERCEL_BRANCH_URL',
    'NODE_ENV',
    'CORS_ORIGIN',
    'STORAGE_DIR',
    'CONTACT_WEBHOOK_URL',
  ];
  const originalEnv = Object.fromEntries(
    savedEnvKeys.map((key) => [key, process.env[key]])
  );

  function restoreEnv() {
    for (const key of savedEnvKeys) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  }

  async function createVercelApp(overrides = {}, appOptions = {}) {
    const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-vercel-'));
    tempDirs.push(storageDir);
    const env = loadEnv({
      nodeEnv: 'production',
      isVercel: true,
      corsOrigin: '',
      storageDir,
      vercelUrl: 'portfolio-preview-123.vercel.app/',
      vercelProjectProductionUrl: 'portfolio-prod.vercel.app',
      vercelBranchUrl: 'https://portfolio-git-main.vercel.app/',
      ...overrides,
    });
    return {
      storageDir,
      env,
      app: createApp({ env, ...appOptions }),
    };
  }

  afterEach(async () => {
    restoreEnv();
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('configures tmp storageDir and allows empty CORS_ORIGIN on VERCEL=1 in production without throwing', () => {
    process.env.VERCEL = '1';
    process.env.NODE_ENV = 'production';
    process.env.CORS_ORIGIN = '';
    delete process.env.STORAGE_DIR;
    process.env.VERCEL_URL = 'my-preview.vercel.app/';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'my-site.vercel.app';
    process.env.VERCEL_BRANCH_URL = 'https://my-branch.vercel.app/';

    const env = loadEnv();

    assert.equal(env.isVercel, true);
    assert.equal(env.storageMode, 'ephemeral-tmp');
    assert.equal(env.storageDir, path.join(os.tmpdir(), 'portfolio-storage'));
    assert.deepEqual(env.corsOrigins, []);
    assert.deepEqual(env.vercelOrigins, [
      'https://my-preview.vercel.app',
      'https://my-site.vercel.app',
      'https://my-branch.vercel.app',
    ]);
  });

  it('still rejects wildcard CORS_ORIGIN=* on Vercel in production and validates CONTACT_WEBHOOK_URL protocol', () => {
    assert.throws(
      () => loadEnv({ nodeEnv: 'production', isVercel: true, corsOrigin: '*' }),
      /CORS_ORIGIN/i
    );
    assert.throws(
      () => loadEnv({ contactWebhookUrl: 'ftp://invalid.example.com/hook' }),
      /CONTACT_WEBHOOK_URL/i
    );
  });

  it('allows Vercel preview/production/branch origins and same-origin x-forwarded-host while rejecting unknown origins', async () => {
    const { app } = await createVercelApp();

    const previewRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://portfolio-preview-123.vercel.app');
    assert.equal(previewRes.status, 200);
    assert.equal(
      previewRes.headers['access-control-allow-origin'],
      'https://portfolio-preview-123.vercel.app'
    );

    const prodRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://portfolio-prod.vercel.app');
    assert.equal(prodRes.status, 200);
    assert.equal(
      prodRes.headers['access-control-allow-origin'],
      'https://portfolio-prod.vercel.app'
    );

    const sameOriginRes = await request(app)
      .get('/api/health')
      .set('x-forwarded-host', 'custom-domain.example.com')
      .set('Origin', 'https://custom-domain.example.com');
    assert.equal(sameOriginRes.status, 200);
    assert.equal(
      sameOriginRes.headers['access-control-allow-origin'],
      'https://custom-domain.example.com'
    );

    const blockedRes = await request(app)
      .get('/api/health')
      .set('x-forwarded-host', 'custom-domain.example.com')
      .set('Origin', 'https://untrusted.example.com');
    assert.equal(blockedRes.headers['access-control-allow-origin'], undefined);
  });

  it('handles X-Forwarded-For cleanly with express-rate-limit on /api/contact and /api/analytics/events', async () => {
    const { app } = await createVercelApp();

    const contactRes = await request(app)
      .post('/api/contact')
      .set('X-Forwarded-For', '203.0.113.45')
      .send({
        name: 'Vercel Tester',
        email: 'vercel@example.com',
        subject: 'Proxy Rate Limit Test',
        message: 'Testing X-Forwarded-For handling behind Vercel proxy.',
      });
    assert.equal(contactRes.status, 201);
    assert.equal(contactRes.body.success, true);

    const analyticsRes = await request(app)
      .post('/api/analytics/events')
      .set('X-Forwarded-For', '203.0.113.45')
      .send({
        sessionId: 'vercel-sess-1',
        eventType: 'page_view',
        target: '/',
        metadata: { mode: '3d' },
      });
    assert.equal(analyticsRes.status, 201);
    assert.equal(analyticsRes.body.success, true);
  });

  it('GET /api/health reports storageMode ephemeral-tmp and runtime vercel-serverless when VERCEL=1', async () => {
    const { app } = await createVercelApp();
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.storageReady, true);
    assert.equal(res.body.data.storageMode, 'ephemeral-tmp');
    assert.equal(res.body.data.runtime, 'vercel-serverless');
  });

  it('handles cold-start missing storage dir and read-only storage check safely', async () => {
    const nonExistentDir = path.join(os.tmpdir(), `portfolio-cold-${Date.now()}`);
    tempDirs.push(nonExistentDir);
    const storage = createStorageService(nonExistentDir);

    const initial = await storage.readJson('analytics.json', { events: [] });
    assert.deepEqual(initial, { events: [] });

    const ready = await storage.isReady();
    assert.equal(ready, true);

    // Null byte in path reliably triggers fs error without modifying system permissions
    const uncreatableStorage = createStorageService(path.join(os.tmpdir(), 'bad\0path'));
    assert.equal(await uncreatableStorage.isReady(), false);
  });

  it('fires optional CONTACT_WEBHOOK_URL with timeout and never fails POST /api/contact when webhook errors', async () => {
    let webhookCalls = 0;
    const failingFetch = async (url, init) => {
      webhookCalls += 1;
      assert.equal(url, 'https://hooks.example.com/contact');
      assert.equal(init.method, 'POST');
      throw new Error('Simulated webhook outage');
    };

    const { app } = await createVercelApp(
      { contactWebhookUrl: 'https://hooks.example.com/contact' },
      { webhookFetch: failingFetch }
    );

    const res = await request(app).post('/api/contact').send({
      name: 'Webhook Tester',
      email: 'webhook@example.com',
      subject: 'Resilient Webhook Check',
      message: 'Ensuring contact submission returns 201 even if webhook fails.',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(webhookCalls, 1);
  });

  it('exports a valid Express app from src/app.js and src/index.js without calling listen() under VERCEL=1', async () => {
    const appRes = await request(defaultApp).get('/api/health');
    assert.equal(appRes.status, 200);
    assert.equal(appRes.body.success, true);

    const script = `
      import http from 'node:http';
      import assert from 'node:assert/strict';
      import request from 'supertest';

      let listenCalls = 0;
      const originalListen = http.Server.prototype.listen;
      http.Server.prototype.listen = function patchedListen(...args) {
        listenCalls += 1;
        return originalListen.apply(this, args);
      };

      const { default: indexApp } = await import('./src/index.js');
      http.Server.prototype.listen = originalListen;

      assert.equal(typeof indexApp, 'function');
      assert.equal(listenCalls, 0);

      const res = await request(indexApp).get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.runtime, 'vercel-serverless');
      assert.equal(res.body.data.storageMode, 'ephemeral-tmp');
    `;

    const child = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', script],
      {
        cwd: SERVER_DIR,
        env: {
          ...process.env,
          VERCEL: '1',
          VERCEL_ENV: 'preview',
          NODE_ENV: 'production',
          CORS_ORIGIN: '',
          PORT: '5000',
        },
        encoding: 'utf8',
        timeout: 4000,
      }
    );

    assert.equal(
      child.status,
      0,
      `Importing src/index.js under VERCEL=1 failed (status=${child.status}, stderr=${child.stderr})`
    );
  });
});
