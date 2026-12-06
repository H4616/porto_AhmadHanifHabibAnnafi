import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { useAnalytics } from '../hooks/useAnalytics';
import { useDeviceCapability } from '../hooks/useDeviceCapability';
import { fallbackSnapshot } from '../data/fallbackSnapshot';

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: vi.fn().mockResolvedValue({ success: true, data, error: null }),
  };
}

describe('Wave 1 hooks', () => {
  const originalFetch = globalThis.fetch;
  const originalMatchMedia = window.matchMedia;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;

  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    window.matchMedia = originalMatchMedia;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  describe('usePortfolioData', () => {
    it('loads bundle, projects, skillsMatrix, and aiPipeline in parallel', async () => {
      globalThis.fetch = vi.fn((url) => {
        if (url.startsWith('/api/portfolio')) {
          return Promise.resolve(
            jsonResponse({
              profile: fallbackSnapshot.profile,
              education: fallbackSnapshot.education,
              skills: fallbackSnapshot.skills,
              experiences: fallbackSnapshot.experiences,
              organizations: fallbackSnapshot.organizations,
            })
          );
        }
        if (url.startsWith('/api/projects')) {
          return Promise.resolve(jsonResponse(fallbackSnapshot.projects));
        }
        if (url.startsWith('/api/skills/matrix')) {
          return Promise.resolve(jsonResponse(fallbackSnapshot.skillsMatrix));
        }
        if (url.startsWith('/api/ai-showcase/pipeline')) {
          return Promise.resolve(jsonResponse(fallbackSnapshot.aiShowcasePipeline));
        }
        return Promise.reject(new Error(`Unexpected URL: ${url}`));
      });

      const { result } = renderHook(() => usePortfolioData());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.isFallback).toBe(false);
      expect(result.current.profile.name).toBe('Ahmad Hanif Habib Annafi');
      expect(result.current.projects).toHaveLength(8);
      expect(result.current.skills.roles).toHaveLength(2);
      expect(result.current.skills.frameworks).toHaveLength(2);
      expect(result.current.skillsMatrix).toEqual(fallbackSnapshot.skillsMatrix);
      expect(result.current.aiPipeline.researchShowcase.stages).toHaveLength(3);
    });

    it('filters projects by category and reports fallback state when offline', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Offline'));

      const { result } = renderHook(() => usePortfolioData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.isFallback).toBe(true);
      expect(result.current.projects).toHaveLength(8);

      await act(async () => {
        await result.current.filterProjectsByCategory('ai-cv');
      });

      expect(result.current.selectedCategory).toBe('ai-cv');
      expect(result.current.projects).toHaveLength(1);
      expect(result.current.projects[0].slug).toBe('pothole-yolo-vit-stylegan3');
    });
  });

  describe('useAnalytics', () => {
    it('persists sessionId and sends Zod-compliant target and mode (3d/2d) payloads', async () => {
      const recordedBodies = [];
      globalThis.fetch = vi.fn((url, init) => {
        if (url === '/api/analytics/summary') {
          return Promise.resolve(jsonResponse(fallbackSnapshot.analyticsSummary));
        }
        if (url === '/api/analytics/events') {
          recordedBodies.push(JSON.parse(init.body));
          return Promise.resolve(jsonResponse({ accepted: true }, 201));
        }
        return Promise.reject(new Error(`Unexpected URL: ${url}`));
      });

      const { result } = renderHook(() => useAnalytics());

      await waitFor(() => expect(result.current.loading).toBe(false));

      const storedSessionId = sessionStorage.getItem('portfolio_telemetry_session_id');
      expect(storedSessionId).toBeTruthy();
      expect(result.current.sessionId).toBe(storedSessionId);

      const pageView = recordedBodies.find((e) => e.eventType === 'page_view');
      expect(pageView).toMatchObject({
        sessionId: storedSessionId,
        eventType: 'page_view',
        target: 'portfolio-home',
      });

      await act(async () => {
        await result.current.trackProjectSelect('safire-arff-yia', { category: 'fullstack' });
        await result.current.track3DToggle(false);
      });

      const projectEvent = recordedBodies.find((e) => e.eventType === 'project_select');
      expect(projectEvent).toEqual({
        sessionId: storedSessionId,
        eventType: 'project_select',
        target: 'safire-arff-yia',
        metadata: { category: 'fullstack' },
      });

      const toggleEvent = recordedBodies.find((e) => e.eventType === '3d_toggle');
      expect(toggleEvent).toEqual({
        sessionId: storedSessionId,
        eventType: '3d_toggle',
        target: '2d',
        metadata: { mode: '2d' },
      });
    });

    it('reuses existing sessionId across hook mounts', async () => {
      sessionStorage.setItem('portfolio_telemetry_session_id', 'existing-sess-42');
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Offline'));

      const { result } = renderHook(() =>
        useAnalytics({ autoLoadSummary: false, trackInitialPageView: false })
      );

      expect(result.current.sessionId).toBe('existing-sess-42');
    });
  });

  describe('useDeviceCapability', () => {
    it('enables 3D mode when WebGL is supported and reduced-motion is false, and toggles to Eco 2D', () => {
      window.matchMedia = vi.fn().mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
      HTMLCanvasElement.prototype.getContext = vi.fn((ctx) =>
        ctx === 'webgl2' ? { mockWebGL2: true } : null
      );

      const { result } = renderHook(() => useDeviceCapability());

      expect(result.current.supportsWebGL).toBe(true);
      expect(result.current.prefersReducedMotion).toBe(false);
      expect(result.current.is3DEnabled).toBe(true);
      expect(result.current.mode).toBe('3d');

      act(() => {
        result.current.toggle3DMode();
      });

      expect(result.current.is3DEnabled).toBe(false);
      expect(result.current.mode).toBe('eco2d');
      expect(result.current.fallbackReason).toBe('user-eco-mode');
    });

    it('forces Eco 2D when WebGL is unavailable and defaults to Eco 2D under reduced motion', () => {
      window.matchMedia = vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
      HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null);

      const { result } = renderHook(() => useDeviceCapability());

      expect(result.current.supportsWebGL).toBe(false);
      expect(result.current.prefersReducedMotion).toBe(true);
      expect(result.current.is3DEnabled).toBe(false);
      expect(result.current.mode).toBe('eco2d');
      expect(result.current.fallbackReason).toBe('webgl-unavailable');

      act(() => {
        result.current.toggle3DMode();
      });

      expect(result.current.is3DEnabled).toBe(false);
      expect(result.current.mode).toBe('eco2d');
    });
  });
});
