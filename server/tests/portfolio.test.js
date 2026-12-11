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

  it('GET /api/portfolio defaults to clean English, strips raw translations, and preserves verified CV & ATS skills', async () => {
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
    assert.equal(profile.availability, 'Open to new opportunities · Completing YIA internship Feb 2027');
    assert.equal(profile.workMode, 'Onsite · Hybrid · Remote');
    assert.equal(profile.whatsappUrl, 'https://wa.me/6282137757978');
    assert.match(profile.summary, /InJourney Airports – Yogyakarta International Airport \(YIA\)/);
    assert.match(profile.summary, /Kemenaker/i);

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
    assert.deepEqual(skills.roles[0].items, [
      'Computer Vision',
      'Machine Learning',
      'YOLOv8m',
      'Vision Transformer (ViT)',
      'StyleGAN3-ADA',
      'Weighted Score Fusion',
      'Python',
    ]);
    assert.deepEqual(skills.roles[1].items, [
      'TypeScript',
      'Next.js 16',
      'PostgreSQL',
      'MySQL',
      'Drizzle ORM',
      'Docker',
      'GitHub Actions',
      'RESTful APIs',
      'Linux, Nginx & PM2',
    ]);
    assert.deepEqual(
      skills.frameworks.map((f) => f.id),
      ['nodejs', 'react']
    );
    assert.deepEqual(skills.frameworks[0].highlights, [
      'Express.js',
      'Better Auth & Security',
      'MySQL / PostgreSQL Integration',
      'PM2 & Linux Service Ops',
    ]);
    assert.equal(skills.frameworks[1].role, 'Frontend & Interactive Web');
    assert.deepEqual(skills.frameworks[1].highlights, [
      'Vite SPA & Next.js 16',
      'Tailwind CSS',
      'Three.js / React Three Fiber',
      'Operational Dashboards & Geolocation',
    ]);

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

    assert.equal(experiences.length, 5);
    assert.equal(
      experiences.find((e) => e.id === 'exp-nawasena-avsec'),
      undefined,
      'exp-nawasena-avsec must be merged into exp-injourney-yia'
    );
    assert.deepEqual(
      experiences.map((e) => e.id),
      [
        'exp-injourney-yia',
        'exp-kkn-duwet',
        'exp-bangkit-2024-cc',
        'exp-bangkit-2023-md',
        'exp-gateball-upn',
      ]
    );

    const yiaExp = experiences[0];
    assert.equal(yiaExp.id, 'exp-injourney-yia');
    assert.equal(yiaExp.organization, 'InJourney Airports – Yogyakarta International Airport (YIA)');
    assert.equal(yiaExp.role, 'Software Developer Intern (Kemenaker Internship)');
    assert.equal(yiaExp.period, 'August 2026 – Present (Ends February 2027)');
    assert.match(yiaExp.status, /On Develop/);
    assert.equal(yiaExp.projectSlug, 'safire-arff-yia');
    assert.deepEqual(yiaExp.projectSlugs, [
      'nawasena-avsec-ecosystem',
      'safire-arff-yia',
      'yia-care-complaints',
    ]);
    assert.equal(yiaExp.highlights.length, 3);
    const yiaExpJson = JSON.stringify(yiaExp);
    assert.match(yiaExpJson, /Nawasena/);
    assert.match(yiaExpJson, /SAFIRE/);
    assert.match(yiaExpJson, /YIA Care/);
    assert.match(yiaExpJson, /https:\/\/nawasena\.yia\.co\.id/);
    assert.match(yiaExpJson, /https:\/\/safire\.yia\.co\.id/);
    assert.match(yiaExpJson, /https:\/\/care\.yia\.co\.id/);
    assert.match(yiaExpJson, /Portal SSO/);
    assert.match(yiaExpJson, /APRS Perimeter/);
    assert.match(yiaExpJson, /e-Logbook & Walking Patrol/);

    const gateballExp = experiences.find((e) => e.id === 'exp-gateball-upn');
    assert.ok(gateballExp);
    assert.equal(gateballExp.role, 'Teaching Assistant (Asisten Dosen) | UPN Veteran Yogyakarta');

    const bangkit2023 = experiences.find((e) => e.id === 'exp-bangkit-2023-md');
    assert.equal(bangkit2023.period, 'August 2023 – January 2024');

    for (const exp of experiences) {
      assert.ok(Array.isArray(exp.highlights));
      assert.ok(exp.highlights.length >= 1 && exp.highlights.length <= 3, `Experience ${exp.id} should have 1-3 concise highlights`);
    }

    const serializedPortfolio = JSON.stringify(res.body.data);
    assert.doesNotMatch(serializedPortfolio, /\bKPPS\b|\bKPU\b/i);
    assert.doesNotMatch(serializedPortfolio, /\b3D\b/i);
    assert.doesNotMatch(serializedPortfolio, /"translations"\s*:/);
    assert.doesNotMatch(serializedPortfolio, /\bAgustus\b|\bJanuari\b|\bJuli\b|\bDesember\b|\bMei\b/i);

    assert.equal(organizations.length, 2);
    assert.equal(organizations[0].organization, 'Linux Study Group (KSL)');
    assert.equal(organizations[1].organization, 'Robotics Study Group (RUVY)');
    assert.equal(organizations[1].period, 'July 2023 – May 2024');
  });

  it('GET /api/portfolio?lang=id returns localized Indonesian content without raw translations wrapper', async () => {
    const app = await createTestApp();
    const res = await request(app).get('/api/portfolio?lang=id');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const { profile, skills, experiences, organizations } = res.body.data;
    assert.equal(skills.frameworks[1].role, 'Frontend & Web Interaktif');
    assert.ok(skills.frameworks[1].highlights.includes('Three.js / React Three Fiber'));
    assert.equal(profile.availability, 'Terbuka menerima peluang baru · Selesai magang YIA Feb 2027');
    assert.equal(profile.workMode, 'Onsite · Hybrid · Remote');
    assert.equal(profile.whatsappUrl, 'https://wa.me/6282137757978');
    assert.equal(
      experiences[0].organization,
      'InJourney Airports – Yogyakarta International Airport (YIA)'
    );
    assert.equal(
      experiences[0].role,
      'Software Developer Intern (Magang Kemenaker)'
    );
    assert.equal(
      experiences[0].period,
      'Agustus 2026 – Sekarang (Selesai Februari 2027)'
    );
    assert.equal(
      experiences.find((e) => e.id === 'exp-bangkit-2023-md').period,
      'Agustus 2023 – Januari 2024'
    );
    assert.equal(organizations[1].period, 'Juli 2023 – Mei 2024');
    assert.doesNotMatch(JSON.stringify(res.body.data), /"translations"\s*:/);
    assert.doesNotMatch(JSON.stringify(res.body.data), /\b3D\b/i);
  });

  it('GET /api/projects returns 8 curated English projects with 0 links.github, enterpriseAccess, and real CV metrics', async () => {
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
      assert.equal(project.links.github, undefined, `Project ${project.slug} must not expose links.github`);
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

    for (const airportSlug of ['safire-arff-yia', 'yia-care-complaints', 'nawasena-avsec-ecosystem']) {
      assert.equal(
        bySlug[airportSlug].organization,
        'InJourney Airports – Yogyakarta International Airport (YIA)'
      );
      assert.equal(
        bySlug[airportSlug].period,
        'August 2026 – Present (Ends February 2027)'
      );
      assert.equal(bySlug[airportSlug].enterpriseAccess, 'private-internal');
    }

    assert.equal(bySlug['safire-arff-yia'].category, 'fullstack');
    assert.equal(bySlug['safire-arff-yia'].scenePreset, 'airport-radar');
    assert.equal(bySlug['safire-arff-yia'].repoLabel, 'YIA-TI/SkyAPAR');
    assert.equal(bySlug['safire-arff-yia'].status, 'Live Production');
    assert.equal(bySlug['safire-arff-yia'].links.live, 'https://safire.yia.co.id');

    assert.equal(bySlug['yia-care-complaints'].category, 'fullstack');
    assert.equal(bySlug['yia-care-complaints'].scenePreset, 'service-ticket');
    assert.equal(bySlug['yia-care-complaints'].repoLabel, 'YIA-TI/SkyCare');
    assert.equal(bySlug['yia-care-complaints'].status, 'Live Production');
    assert.equal(bySlug['yia-care-complaints'].title, 'YIA Care — Customer Complaint & Aspiration Portal');
    assert.equal(bySlug['yia-care-complaints'].links.live, 'https://care.yia.co.id');
    assert.deepEqual(bySlug['yia-care-complaints'].techStack, ['React', 'Vite', 'MySQL', 'REST API']);

    assert.equal(bySlug['nawasena-avsec-ecosystem'].category, 'fullstack');
    assert.equal(bySlug['nawasena-avsec-ecosystem'].scenePreset, 'perimeter-security');
    assert.equal(bySlug['nawasena-avsec-ecosystem'].repoLabel, 'YIA-TI/SkyGuard');
    assert.equal(
      bySlug['nawasena-avsec-ecosystem'].role,
      'Software Developer Intern (Kemenaker — Backend & DevOps)'
    );
    assert.equal(bySlug['nawasena-avsec-ecosystem'].status, 'On Develop');
    assert.equal(bySlug['nawasena-avsec-ecosystem'].links.live, 'https://nawasena.yia.co.id');

    const thesisProj = bySlug['pothole-yolo-vit-stylegan3'];
    assert.equal(thesisProj.category, 'ai-cv');
    assert.equal(thesisProj.scenePreset, 'cv-pothole');
    const thesisJson = JSON.stringify(thesisProj);
    assert.match(thesisJson, /YOLOv8m/);
    assert.match(thesisJson, /Weighted Score Fusion/i);
    assert.match(thesisJson, /\+27\.4%/);
    assert.match(thesisJson, /\+55\.0%/);
    assert.match(thesisJson, /\+8\.49%/);
    assert.match(thesisJson, /\+8\.19%/);
    assert.match(thesisJson, /\+39\.9%/);
    assert.doesNotMatch(thesisJson, /\b0\.781\b|\b0\.613\b/);

    const serializedProjects = JSON.stringify(res.body.data);
    assert.doesNotMatch(serializedProjects, /\bKPPS\b|\bKPU\b/i);
    assert.doesNotMatch(serializedProjects, /\b3D\b/i);
    assert.doesNotMatch(serializedProjects, /"translations"\s*:/);
    assert.doesNotMatch(serializedProjects, /\bAgustus\b|\bJanuari\b|\bJuli\b|\bKeluhan\b|\bMenekan\b/i);
  });

  it('GET /api/projects?lang=id and GET /api/projects/:slug?lang=id return Indonesian translations cleanly', async () => {
    const app = await createTestApp();

    const listRes = await request(app).get('/api/projects?lang=id');
    assert.equal(listRes.status, 200);
    const safire = listRes.body.data.find((p) => p.slug === 'safire-arff-yia');
    const yiaCare = listRes.body.data.find((p) => p.slug === 'yia-care-complaints');
    const nawasena = listRes.body.data.find((p) => p.slug === 'nawasena-avsec-ecosystem');
    for (const p of [safire, yiaCare, nawasena]) {
      assert.equal(p.organization, 'InJourney Airports – Yogyakarta International Airport (YIA)');
      assert.equal(p.period, 'Agustus 2026 – Sekarang (Selesai Februari 2027)');
    }
    assert.equal(nawasena.status, 'Sedang Dikembangkan');
    assert.match(yiaCare.title, /Keluhan & Aspirasi/i);
    assert.doesNotMatch(JSON.stringify(listRes.body.data), /"translations"\s*:/);
    assert.doesNotMatch(JSON.stringify(listRes.body.data), /\b3D\b/i);

    const detailRes = await request(app).get('/api/projects/arff-injourney-yia?lang=id');
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.slug, 'safire-arff-yia');
    assert.match(detailRes.body.data.financialImpact.headline, /Inspeksi ARFF/i);
    assert.doesNotMatch(JSON.stringify(detailRes.body.data), /"translations"\s*:/);

    const badLangRes = await request(app).get('/api/projects?lang=fr');
    assert.equal(badLangRes.status, 400);
    assert.equal(badLangRes.body.error.code, 'VALIDATION_ERROR');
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
    assert.equal(aliasRes.body.data.links.live, 'https://safire.yia.co.id');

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

  it('GET /api/ai-showcase/pipeline serves aiShowcaseData and supports ?lang=en|id localization cleanly', async () => {
    const localizedFixture = {
      researchShowcase: {
        summary: 'English research summary',
        stages: [
          {
            id: 'stylegan3-ada',
            name: 'StyleGAN3-ADA',
            role: 'Synthetic Data Generation',
            translations: {
              id: {
                role: 'Generasi Data Sintetis',
              },
            },
          },
        ],
        translations: {
          id: {
            summary: 'Ringkasan riset Indonesia',
          },
        },
      },
    };

    const customApp = await createTestApp({ loadAiShowcase: async () => localizedFixture });
    const enRes = await request(customApp).get('/api/ai-showcase/pipeline?lang=en');
    assert.equal(enRes.status, 200);
    assert.equal(enRes.body.data.researchShowcase.summary, 'English research summary');
    assert.equal(enRes.body.data.researchShowcase.stages[0].role, 'Synthetic Data Generation');
    assert.doesNotMatch(JSON.stringify(enRes.body.data), /"translations"\s*:/);

    const idRes = await request(customApp).get('/api/ai-showcase/pipeline?lang=id');
    assert.equal(idRes.status, 200);
    assert.equal(idRes.body.data.researchShowcase.summary, 'Ringkasan riset Indonesia');
    assert.equal(idRes.body.data.researchShowcase.stages[0].role, 'Generasi Data Sintetis');
    assert.doesNotMatch(JSON.stringify(idRes.body.data), /"translations"\s*:/);

    if (existsSync(AI_SHOWCASE_PATH)) {
      const app = await createTestApp();
      const realEnRes = await request(app).get('/api/ai-showcase/pipeline');
      assert.equal(realEnRes.status, 200);
      assert.equal(realEnRes.body.success, true);
      assert.equal(realEnRes.body.data.researchShowcase?.stages?.length, 3);
      assert.doesNotMatch(JSON.stringify(realEnRes.body.data), /"translations"\s*:/);
      assert.doesNotMatch(JSON.stringify(realEnRes.body.data), /\b3D\b/i);

      const realIdRes = await request(app).get('/api/ai-showcase/pipeline?lang=id');
      assert.equal(realIdRes.status, 200);
      assert.equal(realIdRes.body.success, true);
      assert.equal(realIdRes.body.data.researchShowcase?.stages?.length, 3);
      assert.doesNotMatch(JSON.stringify(realIdRes.body.data), /"translations"\s*:/);
      assert.doesNotMatch(JSON.stringify(realIdRes.body.data), /\b3D\b/i);
      assert.notEqual(
        realIdRes.body.data.researchShowcase.summary,
        realEnRes.body.data.researchShowcase.summary
      );
    }
  });
});
