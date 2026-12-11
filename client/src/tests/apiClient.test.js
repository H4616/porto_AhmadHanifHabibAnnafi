import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  buildApiUrl,
  fetchAiShowcasePipeline,
  fetchAnalyticsSummary,
  fetchPortfolioBundle,
  fetchProjectBySlug,
  fetchProjects,
  fetchSkillsMatrix,
  submitContactForm,
  trackAnalyticsEvent,
} from '../services/apiClient';
import { fallbackSnapshot } from '../data/fallbackSnapshot';

function createJsonResponse(body, status = 200, headers = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key) => headers[key.toLowerCase()] ?? 'application/json',
    },
    json: vi.fn().mockResolvedValue(body),
    text: vi.fn().mockResolvedValue(JSON.stringify(body)),
  };
}

describe('apiClient', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.useRealTimers();
  });

  describe('buildApiUrl', () => {
    it('uses relative /api prefix by default and supports custom VITE_API_BASE_URL cleanly', () => {
      expect(buildApiUrl('/portfolio', '')).toBe('/api/portfolio');
      expect(buildApiUrl('projects', '')).toBe('/api/projects');
      expect(buildApiUrl('/contact', 'https://api.hanif.dev')).toBe(
        'https://api.hanif.dev/api/contact'
      );
      expect(buildApiUrl('/contact', 'https://api.hanif.dev/')).toBe(
        'https://api.hanif.dev/api/contact'
      );
      expect(buildApiUrl('/contact', 'https://api.hanif.dev/api')).toBe(
        'https://api.hanif.dev/api/contact'
      );
    });
  });

  describe('success envelope parsing', () => {
    it('unwraps { success: true, data } for fetchPortfolioBundle with isFallback false', async () => {
      const liveBundle = {
        profile: { ...fallbackSnapshot.profile, title: 'Live Backend Profile' },
        education: fallbackSnapshot.education,
        skills: fallbackSnapshot.skills,
        experiences: fallbackSnapshot.experiences,
        organizations: fallbackSnapshot.organizations,
      };
      const fetchMock = vi.fn().mockResolvedValue(
        createJsonResponse({ success: true, data: liveBundle, error: null }, 200)
      );
      globalThis.fetch = fetchMock;

      const result = await fetchPortfolioBundle();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][0]).toBe('/api/portfolio?lang=en');
      expect(result).toEqual({
        success: true,
        data: liveBundle,
        isFallback: false,
      });
    });

    it('calls exact backend endpoints /api/skills/matrix and /api/ai-showcase/pipeline', async () => {
      const fetchMock = vi.fn((url) => {
        if (url === '/api/skills/matrix?lang=en') {
          return Promise.resolve(
            createJsonResponse({ success: true, data: fallbackSnapshot.skillsMatrix, error: null })
          );
        }
        if (url === '/api/ai-showcase/pipeline?lang=en') {
          return Promise.resolve(
            createJsonResponse({
              success: true,
              data: fallbackSnapshot.aiShowcasePipeline,
              error: null,
            })
          );
        }
        return Promise.reject(new Error(`Unexpected endpoint: ${url}`));
      });
      globalThis.fetch = fetchMock;

      const skillsRes = await fetchSkillsMatrix();
      const aiRes = await fetchAiShowcasePipeline();

      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        '/api/skills/matrix?lang=en',
        expect.objectContaining({ method: 'GET' })
      );
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        '/api/ai-showcase/pipeline?lang=en',
        expect.objectContaining({ method: 'GET' })
      );
      expect(skillsRes.isFallback).toBe(false);
      expect(skillsRes.data).toEqual(fallbackSnapshot.skillsMatrix);
      expect(aiRes.isFallback).toBe(false);
      expect(aiRes.data.researchShowcase.stages).toHaveLength(3);
    });

    it('passes encoded category query parameter for fetchProjects', async () => {
      const filtered = [fallbackSnapshot.projects[1]];
      const fetchMock = vi.fn().mockResolvedValue(
        createJsonResponse({ success: true, data: filtered, error: null }, 200)
      );
      globalThis.fetch = fetchMock;

      const result = await fetchProjects('ai-cv', { lang: 'id' });

      expect(fetchMock.mock.calls[0][0]).toBe('/api/projects?category=ai-cv&lang=id');
      expect(result.data).toEqual(filtered);
      expect(result.isFallback).toBe(false);
    });

    it('posts contact payload and returns parsed confirmation data', async () => {
      const payload = {
        name: 'Recruiter One',
        email: 'recruiter@company.com',
        subject: 'AI Engineer Opportunity',
        company: 'Tech Corp',
        inquiryType: 'hiring',
        message: 'We would love to discuss an engineering role with you.',
      };
      const serverData = { id: 'msg-101', status: 'received' };
      const fetchMock = vi.fn().mockResolvedValue(
        createJsonResponse({ success: true, data: serverData, error: null }, 201)
      );
      globalThis.fetch = fetchMock;

      const result = await submitContactForm(payload);

      expect(fetchMock).toHaveBeenCalledWith(
        '/api/contact',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(payload),
        })
      );
      expect(result).toEqual({
        success: true,
        data: serverData,
        isFallback: false,
      });
    });
  });

  describe('error envelope handling', () => {
    it('throws structured ApiError when server returns { success: false, error } on GET', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        createJsonResponse(
          {
            success: false,
            data: null,
            error: {
              code: 'NOT_FOUND',
              message: 'Project "non-existent" not found',
            },
          },
          404
        )
      );

      await expect(fetchProjectBySlug('non-existent')).rejects.toMatchObject({
        name: 'ApiError',
        status: 404,
        code: 'NOT_FOUND',
        message: 'Project "non-existent" not found',
      });
    });

    it('throws ApiError with status 429 and retryAfter when contact endpoint rate-limits', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        createJsonResponse(
          {
            success: false,
            data: null,
            error: {
              code: 'RATE_LIMITED',
              message: 'Too many requests. Please wait 60 seconds.',
              retryAfter: 60,
            },
          },
          429,
          { 'retry-after': '60', 'content-type': 'application/json' }
        )
      );

      let caught;
      try {
        await submitContactForm({
          name: 'Test User',
          email: 'test@example.com',
          subject: 'Hello',
          message: 'Testing rate limit error handling.',
        });
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(ApiError);
      expect(caught.status).toBe(429);
      expect(caught.code).toBe('RATE_LIMITED');
      expect(caught.retryAfter).toBe(60);
      expect(caught.message).toContain('Too many requests');
    });
  });

  describe('offline fallback and timeout handling', () => {
    it('returns fallbackSnapshot data with isFallback true when network fails', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

      const bundleRes = await fetchPortfolioBundle();
      const skillsRes = await fetchSkillsMatrix();
      const aiRes = await fetchAiShowcasePipeline();
      const analyticsRes = await fetchAnalyticsSummary();

      expect(bundleRes.isFallback).toBe(true);
      expect(bundleRes.data.profile.email).toBe('habibannafi40@gmail.com');
      expect(bundleRes.data.skills.roles).toHaveLength(2);
      expect(bundleRes.data.skills.frameworks).toHaveLength(2);
      expect(bundleRes.data.experiences).toHaveLength(5);
      expect(JSON.stringify(fallbackSnapshot)).not.toMatch(/\b(?:kpps|kpu)\b/i);

      const yiaProjects = fallbackSnapshot.projects.slice(0, 3);
      expect(yiaProjects.map((p) => p.repoLabel)).toEqual([
        'YIA-TI/SkyAPAR',
        'YIA-TI/SkyCare',
        'YIA-TI/SkyGuard',
      ]);
      expect(yiaProjects.map((p) => p.links.live)).toEqual([
        'https://safire.yia.co.id',
        'https://care.yia.co.id',
        'https://nawasena.yia.co.id',
      ]);
      for (const proj of yiaProjects) {
        expect(proj.period).toMatch(/february 2027/i);
        expect(proj.links.github).toBeUndefined();
      }

      expect(skillsRes.isFallback).toBe(true);
      expect(skillsRes.data).toEqual(fallbackSnapshot.skillsMatrix);

      expect(aiRes.isFallback).toBe(true);
      expect(aiRes.data.researchShowcase.stages).toHaveLength(3);

      expect(analyticsRes.isFallback).toBe(true);
      expect(analyticsRes.data.totalViews).toBe(fallbackSnapshot.analyticsSummary.totalViews);
    });

    it('filters fallback projects by category when offline', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Network down'));

      const result = await fetchProjects('cloud');

      expect(result.isFallback).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].slug).toBe('telabatik-bangkit-gcp');
    });

    it('falls back to matching project by slug offline and throws 404 ApiError for unknown slug', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Network down'));

      const hit = await fetchProjectBySlug('safire-arff-yia');
      expect(hit.isFallback).toBe(true);
      expect(hit.data.slug).toBe('safire-arff-yia');

      await expect(fetchProjectBySlug('does-not-exist')).rejects.toMatchObject({
        status: 404,
        code: 'PROJECT_NOT_FOUND',
      });
    });

    it('aborts request after timeoutMs and gracefully falls back for GET', async () => {
      vi.useFakeTimers();

      globalThis.fetch = vi.fn((_, init) => {
        return new Promise((_, reject) => {
          init.signal.addEventListener('abort', () => {
            const abortErr = new Error('The operation was aborted.');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        });
      });

      const pending = fetchPortfolioBundle({ timeoutMs: 250 });
      await vi.advanceTimersByTimeAsync(260);
      const result = await pending;

      expect(result.isFallback).toBe(true);
      expect(result.data.profile.name).toBe('Ahmad Hanif Habib Annafi');
    });

    it('keeps trackAnalyticsEvent non-blocking when offline while submitContactForm throws ApiError', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Offline'));

      const telemetryResult = await trackAnalyticsEvent({
        sessionId: 'sess-1',
        eventType: 'page_view',
        target: 'portfolio-home',
      });
      expect(telemetryResult.success).toBe(false);
      expect(telemetryResult.isFallback).toBe(true);

      await expect(
        submitContactForm({
          name: 'Test User',
          email: 'test@example.com',
          subject: 'Hello',
          message: 'Offline test submission.',
        })
      ).rejects.toMatchObject({
        name: 'ApiError',
        code: 'NETWORK_ERROR',
      });
    });
  });
});
