import { Router } from 'express';
import { sendSuccess } from '../middleware/errorHandler.js';

/**
 * Creates health check router reporting service metadata, runtime mode, and storage readiness.
 */
export function createHealthRouter({ env, storageService }) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const storageReady = await storageService.isReady();
    sendSuccess(res, {
      status: 'ok',
      service: env.serviceName,
      version: env.version,
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      storageReady,
      storageMode: env.storageMode,
      runtime: env.isVercel ? 'vercel-serverless' : 'node-server',
    });
  });

  return router;
}
