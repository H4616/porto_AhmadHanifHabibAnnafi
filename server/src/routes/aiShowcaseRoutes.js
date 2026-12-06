import { Router } from 'express';
import { sendSuccess } from '../middleware/errorHandler.js';

/**
 * Creates router exposing the AI/Computer Vision pipeline showcase dataset.
 */
export function createAiShowcaseRouter({ portfolioService }) {
  const router = Router();

  router.get('/pipeline', async (req, res) => {
    const pipeline = await portfolioService.getAiShowcasePipeline(req.query.lang);
    sendSuccess(res, pipeline);
  });

  return router;
}
