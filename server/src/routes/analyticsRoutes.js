import { Router } from 'express';
import { sendSuccess } from '../middleware/errorHandler.js';

/**
 * Creates router for analytics event ingestion and privacy-safe aggregate summary.
 */
export function createAnalyticsRouter({
  analyticsService,
  analyticsRateLimiter,
}) {
  const router = Router();

  router.get('/summary', async (_req, res) => {
    const summary = await analyticsService.getSummary();
    sendSuccess(res, summary);
  });

  router.post('/events', analyticsRateLimiter, async (req, res) => {
    const recorded = await analyticsService.recordEvent(req.body);
    sendSuccess(res, recorded, 201);
  });

  return router;
}
