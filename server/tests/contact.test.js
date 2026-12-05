import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

describe('Contact Endpoint', () => {
  const tempDirs = [];

  async function createTestApp() {
    const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-contact-'));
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

  it('POST /api/contact stores valid sanitized message atomically and returns 201', async () => {
    const { app, storageDir } = await createTestApp();

    const res = await request(app).post('/api/contact').send({
      name: '  <b>Budi Santoso</b>\u0000  ',
      email: 'BUDI@Example.COM',
      subject: 'Backend <script>alert(1)</script> Collaboration',
      company: 'Tech <i>Studio</i>',
      inquiryType: 'collaboration',
      message: 'Halo Habib,\u0007 tertarik diskusi proyek <b>IoT & Cloud</b> bersama tim kami.',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'received');
    assert.equal(res.body.data.inquiryType, 'collaboration');
    assert.ok(res.body.data.id);

    const raw = await fs.readFile(path.join(storageDir, 'messages.json'), 'utf8');
    const saved = JSON.parse(raw);
    assert.equal(saved.messages.length, 1);
    assert.equal(saved.messages[0].name, 'Budi Santoso');
    assert.equal(saved.messages[0].email, 'budi@example.com');
    assert.doesNotMatch(saved.messages[0].subject, /<script>|<\/script>/);
    assert.equal(saved.messages[0].company, 'Tech Studio');
    assert.doesNotMatch(saved.messages[0].message, /<b>|<\/b>|\u0007/);
  });

  it('POST /api/contact validates fields and rejects empty post-sanitization values', async () => {
    const { app } = await createTestApp();

    const invalidBodies = [
      {
        name: '<script></script>',
        email: 'valid@example.com',
        subject: 'Valid Subject',
        message: 'This is a valid contact message with enough length.',
      },
      {
        name: 'A',
        email: 'not-an-email',
        subject: 'Hi',
        inquiryType: 'invalid_type',
        message: 'Too short',
      },
      {
        name: 'Valid Name',
        email: 'valid@example.com',
        subject: 'Valid Subject',
        message: 'a'.repeat(2001),
      },
    ];

    for (const body of invalidBodies) {
      const res = await request(app).post('/api/contact').send(body);
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'VALIDATION_ERROR');
      assert.ok(res.body.error.details.length >= 1);
    }
  });

  it('POST /api/contact rejects malformed JSON body with 400 VALIDATION_ERROR', async () => {
    const { app } = await createTestApp();

    const res = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send('{"name": "broken json"');

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  it('POST /api/contact enforces rate limit of 5 requests per 15 minutes per IP with 429 RATE_LIMITED', async () => {
    const { app, storageDir } = await createTestApp();

    const validPayload = {
      name: 'Rate Tester',
      email: 'tester@example.com',
      subject: 'Rate Limit Check',
      message: 'Testing rate limiter boundary behavior on contact route.',
    };

    for (let i = 0; i < 5; i++) {
      const okRes = await request(app).post('/api/contact').send(validPayload);
      assert.equal(okRes.status, 201);
    }

    const blockedRes = await request(app).post('/api/contact').send(validPayload);
    assert.equal(blockedRes.status, 429);
    assert.equal(blockedRes.body.success, false);
    assert.equal(blockedRes.body.error.code, 'RATE_LIMITED');

    const raw = await fs.readFile(path.join(storageDir, 'messages.json'), 'utf8');
    const saved = JSON.parse(raw);
    assert.equal(saved.messages.length, 5);
  });

  it('POST /api/contact serializes concurrent atomic writes without losing records', async () => {
    const { app, storageDir } = await createTestApp();

    const concurrentRequests = Array.from({ length: 5 }, (_, idx) =>
      request(app).post('/api/contact').send({
        name: `Sender ${idx}`,
        email: `sender${idx}@example.com`,
        subject: `Concurrent Subject ${idx}`,
        message: `Concurrent message payload number ${idx} testing atomic queue.`,
      })
    );

    const results = await Promise.all(concurrentRequests);
    for (const res of results) {
      assert.equal(res.status, 201);
    }

    const raw = await fs.readFile(path.join(storageDir, 'messages.json'), 'utf8');
    const saved = JSON.parse(raw);
    assert.equal(saved.messages.length, 5);
    const filesLeft = await fs.readdir(storageDir);
    assert.deepEqual(filesLeft, ['messages.json']);
  });

  it('POST /api/contact defaults inquiryType to general when optional fields are omitted', async () => {
    const { app, storageDir } = await createTestApp();

    const res = await request(app).post('/api/contact').send({
      name: 'Andi Wijaya',
      email: 'andi@example.com',
      subject: 'General Question',
      message: 'Hello Ahmad, I would like to ask about your backend architecture.',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.inquiryType, 'general');

    const raw = await fs.readFile(path.join(storageDir, 'messages.json'), 'utf8');
    const saved = JSON.parse(raw);
    assert.equal(saved.messages[0].company, null);
    assert.equal(saved.messages[0].inquiryType, 'general');
  });
});
