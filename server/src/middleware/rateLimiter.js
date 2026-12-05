import { rateLimit } from 'express-rate-limit';

function buildRateLimitResponse(message) {
  return {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message,
      details: [],
    },
  };
}

/**
 * Creates a strict per-IP rate limiter for contact submissions (5 requests / 15 minutes).
 */
export function createContactRateLimiter({
  windowMs = 15 * 60 * 1000,
  limit = 5,
} = {}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
      res
        .status(429)
        .json(buildRateLimitResponse('Too many contact submissions. Please try again later.'));
    },
  });
}

/**
 * Creates a protective per-IP rate limiter for analytics event ingestion.
 */
export function createAnalyticsRateLimiter({
  windowMs = 60 * 1000,
  limit = 120,
} = {}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
      res
        .status(429)
        .json(buildRateLimitResponse('Too many analytics events. Please slow down.'));
    },
  });
}

export const contactRateLimiter = createContactRateLimiter();
export const analyticsRateLimiter = createAnalyticsRateLimiter();
