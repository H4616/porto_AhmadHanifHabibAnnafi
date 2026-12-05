import { useCallback, useEffect, useRef, useState } from 'react';
import { fallbackSnapshot } from '../data/fallbackSnapshot';
import { fetchAnalyticsSummary, trackAnalyticsEvent } from '../services/apiClient';

const SESSION_STORAGE_KEY = 'portfolio_telemetry_session_id';

export const ANALYTICS_EVENT_TYPES = [
  'page_view',
  'section_view',
  'project_select',
  'domain_focus',
  '3d_toggle',
  'ai_stage_select',
];

function createSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `sess_${crypto.randomUUID()}`;
  }
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateSessionId() {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) {
      return existing;
    }
    const created = createSessionId();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return createSessionId();
  }
}

function sanitizeMetadata(rawMeta = {}) {
  const metadata = {};
  if (rawMeta.mode === '3d' || rawMeta.mode === '2d') {
    metadata.mode = rawMeta.mode;
  } else if (rawMeta.mode === 'eco2d') {
    metadata.mode = '2d';
  }
  if (typeof rawMeta.category === 'string' && rawMeta.category.trim().length > 0) {
    metadata.category = rawMeta.category.trim().slice(0, 50);
  }
  return Object.keys(metadata).length > 0 ? metadata : undefined;
}

export function useAnalytics({
  autoLoadSummary = true,
  trackInitialPageView = true,
} = {}) {
  const [sessionId] = useState(() => getOrCreateSessionId());
  const [summary, setSummary] = useState(fallbackSnapshot.analyticsSummary);
  const [loading, setLoading] = useState(autoLoadSummary);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState(null);
  const trackedInitialViewRef = useRef(false);

  const refreshSummary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAnalyticsSummary();
      setSummary(res.data || fallbackSnapshot.analyticsSummary);
      setIsFallback(Boolean(res.isFallback));
      setError(null);
      return res;
    } catch (err) {
      setSummary(fallbackSnapshot.analyticsSummary);
      setIsFallback(true);
      setError(err?.message || 'Unable to load analytics summary');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const trackEvent = useCallback(
    async (eventType, targetOrMeta = 'home', maybeMetadata = {}) => {
      let target = 'home';
      let rawMeta = maybeMetadata;

      if (typeof targetOrMeta === 'string' && targetOrMeta.trim()) {
        target = targetOrMeta.trim().slice(0, 80);
      } else if (targetOrMeta && typeof targetOrMeta === 'object') {
        rawMeta = targetOrMeta;
        target =
          String(
            targetOrMeta.target ||
              targetOrMeta.projectSlug ||
              targetOrMeta.sectionId ||
              targetOrMeta.domain ||
              targetOrMeta.stageId ||
              targetOrMeta.mode ||
              eventType ||
              'home'
          )
            .trim()
            .slice(0, 80) || 'home';
      }

      const metadata = sanitizeMetadata(rawMeta);
      const payload = {
        sessionId,
        eventType,
        target,
        ...(metadata ? { metadata } : {}),
      };

      setSummary((prev) => {
        const base = prev || fallbackSnapshot.analyticsSummary;
        const nextSectionEngagement = { ...(base.sectionEngagement || {}) };
        if (eventType === 'section_view') {
          nextSectionEngagement[target] = (nextSectionEngagement[target] || 0) + 1;
        }
        const currentMode = base.modeUsage || { interactive3D: 0, reduced2D: 0 };
        const nextModeUsage =
          metadata?.mode === '3d'
            ? { ...currentMode, interactive3D: (currentMode.interactive3D || 0) + 1 }
            : metadata?.mode === '2d'
              ? { ...currentMode, reduced2D: (currentMode.reduced2D || 0) + 1 }
              : currentMode;

        return {
          ...base,
          totalViews:
            eventType === 'page_view' ? (base.totalViews || 0) + 1 : base.totalViews || 0,
          sectionEngagement: nextSectionEngagement,
          modeUsage: nextModeUsage,
        };
      });

      try {
        return await trackAnalyticsEvent(payload);
      } catch (err) {
        return {
          success: false,
          data: null,
          isFallback: true,
          error: err?.message,
        };
      }
    },
    [sessionId]
  );

  useEffect(() => {
    if (autoLoadSummary) {
      refreshSummary();
    }
  }, [autoLoadSummary, refreshSummary]);

  useEffect(() => {
    if (trackInitialPageView && !trackedInitialViewRef.current) {
      trackedInitialViewRef.current = true;
      trackEvent('page_view', 'portfolio-home');
    }
  }, [trackInitialPageView, trackEvent]);

  const trackSectionView = useCallback(
    (sectionId, extra = {}) => trackEvent('section_view', sectionId || 'hero', extra),
    [trackEvent]
  );

  const trackProjectSelect = useCallback(
    (projectSlug, extra = {}) =>
      trackEvent('project_select', projectSlug || 'unknown-project', extra),
    [trackEvent]
  );

  const trackDomainFocus = useCallback(
    (domain, extra = {}) => trackEvent('domain_focus', domain || 'ai-ml', extra),
    [trackEvent]
  );

  const track3DToggle = useCallback(
    (enabled, extra = {}) => {
      const mode = enabled ? '3d' : '2d';
      return trackEvent('3d_toggle', mode, { ...extra, mode });
    },
    [trackEvent]
  );

  const trackAiStageSelect = useCallback(
    (stageId, extra = {}) => trackEvent('ai_stage_select', stageId || 'stylegan3-ada', extra),
    [trackEvent]
  );

  return {
    sessionId,
    summary,
    loading,
    isFallback,
    error,
    trackEvent,
    trackSectionView,
    trackProjectSelect,
    trackDomainFocus,
    track3DToggle,
    trackAiStageSelect,
    refreshSummary,
  };
}

export default useAnalytics;
