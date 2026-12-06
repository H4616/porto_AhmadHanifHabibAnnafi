import { fallbackSnapshot, getLocalizedFallbackSnapshot } from '../data/fallbackSnapshot';

export const DEFAULT_TIMEOUT_MS = 5000;

export const API_ENDPOINTS = {
  portfolioBundle: '/portfolio',
  projects: '/projects',
  projectBySlug: (slug) => `/projects/${encodeURIComponent(slug)}`,
  skillsMatrix: '/skills/matrix',
  aiShowcasePipeline: '/ai-showcase/pipeline',
  analyticsSummary: '/analytics/summary',
  analyticsEvents: '/analytics/events',
  contact: '/contact',
};

export class ApiError extends Error {
  constructor(
    message,
    { status = 500, code = 'API_ERROR', details = null, retryAfter = null } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

class NetworkOrGatewayError extends Error {
  constructor(message, code = 'NETWORK_ERROR') {
    super(message);
    this.name = 'NetworkOrGatewayError';
    this.code = code;
  }
}

function normalizeLang(lang) {
  return lang === 'id' ? 'id' : 'en';
}

function appendQueryParams(path, params = {}) {
  const search = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      search.set(key, String(val).trim());
    }
  }
  const qs = search.toString();
  return qs ? `${path}?${qs}` : path;
}

export function buildApiUrl(path, baseOverride) {
  const rawBase =
    baseOverride !== undefined
      ? baseOverride
      : (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '';

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const trimmedBase = String(rawBase).trim().replace(/\/+$/, '');

  if (!trimmedBase) {
    return `/api${normalizedPath}`;
  }

  if (trimmedBase.endsWith('/api')) {
    return `${trimmedBase}${normalizedPath}`;
  }

  return `${trimmedBase}/api${normalizedPath}`;
}

async function fetchJsonEnvelope(path, options = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, baseUrl, ...fetchOptions } = options;
  const url = buildApiUrl(path, baseUrl);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(fetchOptions.body ? { 'Content-Type': 'application/json' } : {}),
        ...(fetchOptions.headers || {}),
      },
    });

    let payload = null;
    let parsedJson = false;

    try {
      payload = await response.json();
      parsedJson = true;
    } catch {
      parsedJson = false;
    }

    if (!parsedJson || typeof payload !== 'object' || payload === null) {
      throw new NetworkOrGatewayError(
        `Non-JSON response from ${url} (status ${response.status})`,
        response.status >= 500 ? 'GATEWAY_UNAVAILABLE' : 'INVALID_RESPONSE'
      );
    }

    if (!response.ok || payload.success === false) {
      const errObj = payload.error || {};
      const retryHeader = response.headers?.get?.('retry-after');
      const parsedRetry =
        errObj.retryAfter ?? (retryHeader && !Number.isNaN(Number(retryHeader)) ? Number(retryHeader) : null);

      throw new ApiError(
        errObj.message || payload.message || `Request failed with status ${response.status}`,
        {
          status: response.status,
          code: errObj.code || 'API_ERROR',
          details: errObj.details ?? null,
          retryAfter: parsedRetry,
        }
      );
    }

    return {
      success: true,
      data: payload.data,
      isFallback: false,
    };
  } catch (err) {
    if (err instanceof ApiError || err instanceof NetworkOrGatewayError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new NetworkOrGatewayError(
        `Request timed out after ${timeoutMs}ms`,
        'TIMEOUT_ERROR'
      );
    }
    throw new NetworkOrGatewayError(err?.message || 'Network request failed', 'NETWORK_ERROR');
  } finally {
    clearTimeout(timeoutId);
  }
}

async function getWithFallback(path, fallbackProvider, options = {}) {
  try {
    return await fetchJsonEnvelope(path, { method: 'GET', ...options });
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    const data = typeof fallbackProvider === 'function' ? fallbackProvider() : fallbackProvider;
    return {
      success: true,
      data,
      isFallback: true,
      fallbackReason: err.message,
    };
  }
}

export async function fetchPortfolioBundle(options = {}) {
  const { lang = 'en', ...restOptions } = options;
  const resolvedLang = normalizeLang(lang);
  const path = appendQueryParams(API_ENDPOINTS.portfolioBundle, { lang: resolvedLang });

  return getWithFallback(
    path,
    () => {
      const snap = getLocalizedFallbackSnapshot(resolvedLang);
      return {
        profile: snap.profile,
        education: snap.education,
        skills: snap.skills,
        experiences: snap.experiences,
        organizations: snap.organizations,
        projects: snap.projects,
      };
    },
    restOptions
  );
}

export async function fetchProjects(category = '', options = {}) {
  const { lang = 'en', ...restOptions } = options;
  const resolvedLang = normalizeLang(lang);
  const normalizedCategory = typeof category === 'string' ? category.trim() : '';
  const hasCategoryFilter =
    normalizedCategory.length > 0 && normalizedCategory.toLowerCase() !== 'all';

  const path = appendQueryParams(API_ENDPOINTS.projects, {
    ...(hasCategoryFilter ? { category: normalizedCategory } : {}),
    lang: resolvedLang,
  });

  return getWithFallback(
    path,
    () => {
      const snap = getLocalizedFallbackSnapshot(resolvedLang);
      if (!hasCategoryFilter) {
        return snap.projects;
      }
      const target = normalizedCategory.toLowerCase();
      return snap.projects.filter(
        (project) =>
          project.category?.toLowerCase() === target ||
          project.domain?.toLowerCase() === target
      );
    },
    restOptions
  );
}

export async function fetchProjectBySlug(slug, options = {}) {
  const { lang = 'en', ...restOptions } = options;
  const resolvedLang = normalizeLang(lang);
  const path = appendQueryParams(API_ENDPOINTS.projectBySlug(slug), { lang: resolvedLang });

  try {
    return await fetchJsonEnvelope(path, {
      method: 'GET',
      ...restOptions,
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    const snap = getLocalizedFallbackSnapshot(resolvedLang);
    const matched = snap.projects.find((project) => project.slug === slug);
    if (!matched) {
      throw new ApiError(`Project "${slug}" was not found.`, {
        status: 404,
        code: 'PROJECT_NOT_FOUND',
      });
    }
    return {
      success: true,
      data: matched,
      isFallback: true,
      fallbackReason: err.message,
    };
  }
}

export async function fetchSkillsMatrix(options = {}) {
  const { lang = 'en', ...restOptions } = options;
  const resolvedLang = normalizeLang(lang);
  const path = appendQueryParams(API_ENDPOINTS.skillsMatrix, { lang: resolvedLang });

  return getWithFallback(
    path,
    () => fallbackSnapshot.skillsMatrix,
    restOptions
  );
}

export async function fetchAiShowcasePipeline(options = {}) {
  const { lang = 'en', ...restOptions } = options;
  const resolvedLang = normalizeLang(lang);
  const path = appendQueryParams(API_ENDPOINTS.aiShowcasePipeline, { lang: resolvedLang });

  return getWithFallback(
    path,
    () => getLocalizedFallbackSnapshot(resolvedLang).aiShowcasePipeline,
    restOptions
  );
}

export async function fetchAnalyticsSummary(options = {}) {
  return getWithFallback(
    API_ENDPOINTS.analyticsSummary,
    () => fallbackSnapshot.analyticsSummary,
    options
  );
}

export async function trackAnalyticsEvent(payload, options = {}) {
  try {
    return await fetchJsonEnvelope(API_ENDPOINTS.analyticsEvents, {
      method: 'POST',
      body: JSON.stringify(payload),
      ...options,
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    return {
      success: false,
      data: null,
      isFallback: true,
      fallbackReason: err.message,
    };
  }
}

export async function submitContactForm(payload, options = {}) {
  try {
    return await fetchJsonEnvelope(API_ENDPOINTS.contact, {
      method: 'POST',
      body: JSON.stringify(payload),
      ...options,
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(
      err.code === 'TIMEOUT_ERROR'
        ? 'Request timed out. Please try again or reach out directly via email.'
        : 'Unable to reach the backend server. Please use direct email or WhatsApp below.',
      {
        status: 0,
        code: err.code || 'NETWORK_ERROR',
      }
    );
  }
}

export default {
  ApiError,
  buildApiUrl,
  fetchPortfolioBundle,
  fetchProjects,
  fetchProjectBySlug,
  fetchSkillsMatrix,
  fetchAiShowcasePipeline,
  fetchAnalyticsSummary,
  trackAnalyticsEvent,
  submitContactForm,
};
