import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

const TESTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_MATRIX_PATH = path.resolve(TESTS_DIR, '../src/data/skillsMatrixData.js');
const AI_SHOWCASE_PATH = path.resolve(TESTS_DIR, '../src/data/aiShowcaseData.js');

describe('Portfolio & Showcase Endpoints', () => {
  const tempDirs = [];

  async function createTestApp(extraOptions = {}) {
    const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-data-'));
    tempDirs.push(storageDir);
    return createApp({
      env: loadEnv({
        nodeEnv: 'test',
        corsOrigin: 'http://localhost:5173',
        storageDir,
      }),
      ...extraOptions,
    });
  }

  afterEach(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('GET /api/portfolio returns updated CV profile, 6 experiences (no KPPS/KPU), and focused roles/frameworks skills', async () => {
    const app = await createTestApp();
    const res = await request(app).get('/api/portfolio');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const { profile, education, skills, experiences, organizations } = res.body.data;

    assert.equal(profile.name, 'Ahmad Hanif Habib Annafi');
    assert.equal(profile.title, 'AI / ML Engineer & Software Developer (Node.js · React)');
    assert.equal(profile.email, 'habibannafi40@gmail.com');
    assert.equal(profile.phone, '082137757978');
    assert.equal(profile.linkedin, 'https://www.linkedin.com/in/habib-annafi');
    assert.equal(profile.github, 'https://github.com/H4616');
    assert.match(profile.summary, /Nawasena/);
    assert.match(profile.summary, /SAFIRE/);
    assert.match(profile.summary, /YIA Care/);

    assert.equal(education.length, 2);
    assert.match(education[0].institution, /Universitas Pembangunan Nasional/i);
    assert.equal(education[0].period, '2021 - 2026');
    assert.equal(education[0].gpa, '3.6');
    assert.equal(education[0].title, 'S.Kom');
    assert.match(education[0].thesis, /StyleGAN3-ADA/);
    assert.equal(education[1].institution, 'SMA Negeri 1 Pengasih');
    assert.equal(education[1].period, '2018 - 2021');
    assert.equal(education[1].averageScore, '80.33');

    assert.deepEqual(Object.keys(skills).sort(), ['frameworks', 'roles']);
    assert.deepEqual(
      skills.roles.map((r) => r.id),
      ['ai-ml', 'software-dev']
    );
    assert.deepEqual(
      skills.frameworks.map((f) => f.id),
      ['nodejs', 'react']
    );
    const serializedSkills = JSON.stringify(skills);
    for (const removedSkill of [
      'PHP',
      'Laravel',
      'Java',
      'C++',
      'Flutter',
      'IoT',
      'GCP',
      'Telegram',
      'Figma',
      'Android Studio',
    ]) {
      assert.ok(
        !serializedSkills.includes(removedSkill),
        `Skills section should not include removed skill: ${removedSkill}`
      );
    }

    assert.equal(experiences.length, 6);
    assert.equal(experiences[0].id, 'exp-nawasena-avsec');
    assert.equal(experiences[0].role, 'Backend Engineer & DevOps');
    assert.equal(experiences[0].period, '2026 – Present (In Progress)');
    assert.equal(experiences[0].projectSlug, 'nawasena-avsec-ecosystem');
    assert.equal(experiences[1].id, 'exp-injourney-yia');
    assert.match(JSON.stringify(experiences[1]), /safire\.yia\.co\.id/);
    assert.match(JSON.stringify(experiences[1]), /care\.yia\.co\.id/);
    for (const exp of experiences) {
      assert.ok(Array.isArray(exp.highlights));
      assert.ok(exp.highlights.length >= 1 && exp.highlights.length <= 3, `Experience ${exp.id} should have 1-3 concise highlights`);
    }

    const serializedPortfolio = JSON.stringify(res.body.data);
    assert.doesNotMatch(serializedPortfolio, /\bKPPS\b|\bKPU\b/i);

    assert.equal(organizations.length, 2);
    assert.equal(organizations[0].organization, 'Linux Study Group (KSL)');
    assert.equal(organizations[1].organization, 'Robotics Study Group (RUVY)');
  });

  it('GET /api/projects returns 8 curated projects with required schema, financialImpact, and live links', async () => {
    const app = await createTestApp();
    const res = await request(app).get('/api/projects');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 8);
    assert.deepEqual(
      res.body.data.map((p) => p.slug),
      [
        'safire-arff-yia',
        'yia-care-complaints',
        'nawasena-avsec-ecosystem',
        'pothole-yolo-vit-stylegan3',
        'telabatik-bangkit-gcp',
        'duwet-iot-ph-monitoring',
        'empaq-bangkit-android',
        'ruvy-wheel-robot',
      ]
    );

    const requiredKeys = [
      'id',
      'slug',
      'title',
      'subtitle',
      'category',
      'featured',
      'period',
      'role',
      'organization',
      'summary',
      'problem',
      'solution',
      'architectureHighlights',
      'impactMetrics',
      'financialImpact',
      'techStack',
      'scenePreset',
      'links',
    ];

    for (const project of res.body.data) {
      for (const key of requiredKeys) {
        assert.ok(Object.hasOwn(project, key), `Project ${project.slug} missing key ${key}`);
      }
      assert.equal(typeof project.featured, 'boolean', `Project ${project.slug} featured must be boolean`);
      assert.ok(Array.isArray(project.impactMetrics));
      assert.ok(project.impactMetrics.length >= 1 && project.impactMetrics.length <= 3, `Project ${project.slug} impactMetrics must be <= 3 items`);
      assert.equal(typeof project.financialImpact.headline, 'string');
      assert.ok(project.financialImpact.headline.length > 0);
      assert.equal(typeof project.financialImpact.summary, 'string');
      assert.ok(project.financialImpact.summary.length > 0);
      assert.ok(Array.isArray(project.financialImpact.levers));
      assert.ok(project.financialImpact.levers.length >= 2 && project.financialImpact.levers.length <= 3);
      assert.doesNotMatch(
        JSON.stringify(project.financialImpact),
        /\bRp\b|\d+%/i,
        `Project ${project.slug} financialImpact must not contain fake Rupiah or percentage metrics`
      );
    }

    const featuredSlugs = res.body.data.filter((p) => p.featured).map((p) => p.slug);
    const historicalSlugs = res.body.data.filter((p) => !p.featured).map((p) => p.slug);
    assert.deepEqual(featuredSlugs, [
      'safire-arff-yia',
      'yia-care-complaints',
      'nawasena-avsec-ecosystem',
      'pothole-yolo-vit-stylegan3',
    ]);
    assert.deepEqual(historicalSlugs, [
      'telabatik-bangkit-gcp',
      'duwet-iot-ph-monitoring',
      'empaq-bangkit-android',
      'ruvy-wheel-robot',
    ]);

    const bySlug = Object.fromEntries(res.body.data.map((p) => [p.slug, p]));
    assert.equal(bySlug['safire-arff-yia'].category, 'fullstack');
    assert.equal(bySlug['safire-arff-yia'].scenePreset, 'airport-radar');
    assert.equal(bySlug['safire-arff-yia'].repoLabel, 'Project_Magang_Kemenaker_YIA');
    assert.equal(bySlug['safire-arff-yia'].links.live, 'https://safire.yia.co.id/login');

    assert.equal(bySlug['yia-care-complaints'].category, 'fullstack');
    assert.equal(bySlug['yia-care-complaints'].scenePreset, 'service-ticket');
    assert.equal(bySlug['yia-care-complaints'].repoLabel, 'Customer_Complain_Form');
    assert.equal(bySlug['yia-care-complaints'].links.live, 'https://care.yia.co.id/');
    assert.deepEqual(bySlug['yia-care-complaints'].techStack, ['React', 'Vite', 'MySQL', 'REST API']);

    assert.equal(bySlug['nawasena-avsec-ecosystem'].category, 'fullstack');
    assert.equal(bySlug['nawasena-avsec-ecosystem'].scenePreset, 'perimeter-security');
    assert.equal(bySlug['nawasena-avsec-ecosystem'].repoLabel, 'nawasena');
    assert.deepEqual(bySlug['nawasena-avsec-ecosystem'].links, {});

    assert.equal(bySlug['pothole-yolo-vit-stylegan3'].category, 'ai-cv');
    assert.equal(bySlug['pothole-yolo-vit-stylegan3'].scenePreset, 'cv-pothole');
    assert.equal(bySlug['telabatik-bangkit-gcp'].category, 'cloud');
    assert.equal(bySlug['telabatik-bangkit-gcp'].scenePreset, 'cloud-mesh');
    assert.equal(bySlug['duwet-iot-ph-monitoring'].category, 'iot');
    assert.equal(bySlug['duwet-iot-ph-monitoring'].scenePreset, 'iot-sensor');
    assert.equal(bySlug['empaq-bangkit-android'].category, 'mobile');
    assert.equal(bySlug['empaq-bangkit-android'].scenePreset, 'mobile-node');
    assert.equal(bySlug['ruvy-wheel-robot'].category, 'iot');
    assert.equal(bySlug['ruvy-wheel-robot'].scenePreset, 'robotics-rover');

    assert.doesNotMatch(JSON.stringify(res.body.data), /\bKPPS\b|\bKPU\b/i);
  });

  it('GET /api/projects filters by category and rejects invalid category', async () => {
    const app = await createTestApp();

    const cases = [
      ['all', 8],
      ['ai-cv', 1],
      ['cloud', 1],
      ['iot', 2],
      ['fullstack', 3],
      ['mobile', 1],
    ];

    for (const [category, expectedCount] of cases) {
      const res = await request(app).get(`/api/projects?category=${category}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.data.length, expectedCount);
    }

    const invalidRes = await request(app).get('/api/projects?category=blockchain');
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.success, false);
    assert.equal(invalidRes.body.error.code, 'VALIDATION_ERROR');
  });

  it('GET /api/projects/:slug resolves canonical slugs, arff-injourney-yia alias, and 404 for unknown slug', async () => {
    const app = await createTestApp();

    const okRes = await request(app).get('/api/projects/pothole-yolo-vit-stylegan3');
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.success, true);
    assert.equal(okRes.body.data.slug, 'pothole-yolo-vit-stylegan3');
    assert.equal(okRes.body.data.scenePreset, 'cv-pothole');

    const aliasRes = await request(app).get('/api/projects/arff-injourney-yia');
    assert.equal(aliasRes.status, 200);
    assert.equal(aliasRes.body.success, true);
    assert.equal(aliasRes.body.data.slug, 'safire-arff-yia');
    assert.equal(aliasRes.body.data.links.live, 'https://safire.yia.co.id/login');

    const notFoundRes = await request(app).get('/api/projects/non-existent-slug');
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.success, false);
    assert.equal(notFoundRes.body.error.code, 'NOT_FOUND');
  });

  it('GET /api/skills/matrix serves skillsMatrixData with standard envelope', async () => {
    if (existsSync(SKILLS_MATRIX_PATH)) {
      const app = await createTestApp();
      const res = await request(app).get('/api/skills/matrix');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(Array.isArray(res.body.data.radarScores));
      assert.ok(res.body.data.radarScores.length >= 1);
      assert.ok(Array.isArray(res.body.data.timelineSeries));
      return;
    }

    const fixture = { domains: [{ id: 'ai-cv', label: 'AI & Computer Vision' }] };
    const app = await createTestApp({ loadSkillsMatrix: async () => fixture });
    const res = await request(app).get('/api/skills/matrix');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data, fixture);
  });

  it('GET /api/ai-showcase/pipeline serves aiShowcaseData with standard envelope', async () => {
    if (existsSync(AI_SHOWCASE_PATH)) {
      const app = await createTestApp();
      const res = await request(app).get('/api/ai-showcase/pipeline');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.researchShowcase?.stages?.length, 3);
      return;
    }

    const fixture = { stages: [{ id: 'stylegan3', name: 'StyleGAN3-ADA' }] };
    const app = await createTestApp({ loadAiShowcase: async () => fixture });
    const res = await request(app).get('/api/ai-showcase/pipeline');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data, fixture);
  });
});
