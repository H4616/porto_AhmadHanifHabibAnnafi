import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { loadEnv } from './config/env.js';
import {
  createErrorHandler,
  notFoundHandler,
} from './middleware/errorHandler.js';
import {
  createAnalyticsRateLimiter,
  createContactRateLimiter,
} from './middleware/rateLimiter.js';
import { createAiShowcaseRouter } from './routes/aiShowcaseRoutes.js';
import { createAnalyticsRouter } from './routes/analyticsRoutes.js';
import { createContactRouter } from './routes/contactRoutes.js';
import { createHealthRouter } from './routes/healthRoutes.js';
import { createPortfolioRouter } from './routes/portfolioRoutes.js';
import { createAnalyticsService } from './services/analyticsService.js';
import { createContactService } from './services/contactService.js';
import { createPortfolioService } from './services/portfolioService.js';
import { createStorageService } from './services/storageService.js';

/**
 * Builds an isolated Express application without binding a network port.
 */
export function createApp(options = {}) {
  const env = options.env ?? loadEnv();
  const storageService =
    options.storageService ?? createStorageService(env.storageDir);
  const portfolioService =
    options.portfolioService ??
    createPortfolioService({
      loadSkillsMatrix: options.loadSkillsMatrix,
      loadAiShowcase: options.loadAiShowcase,
    });
  const analyticsService =
    options.analyticsService ?? createAnalyticsService(storageService);
  const contactService =
    options.contactService ??
    createContactService(storageService, {
      contactWebhookUrl: env.contactWebhookUrl,
      fetchImpl: options.webhookFetch,
    });

  const contactRateLimiter =
    options.contactRateLimiter ?? createContactRateLimiter();
  const analyticsRateLimiter =
    options.analyticsRateLimiter ?? createAnalyticsRateLimiter();

  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors((req, callback) => {
      const requestOrigin = req.headers.origin;
      const allowedOrigins = new Set([
        ...env.corsOrigins,
        ...(env.vercelOrigins ?? []),
      ]);

      if (env.isVercel) {
        const rawHost = String(
          req.headers['x-forwarded-host'] || req.headers.host || ''
        )
          .split(',')[0]
          .trim();
        if (rawHost && rawHost !== '*' && !/[\s/?#]/.test(rawHost)) {
          allowedOrigins.add(`https://${rawHost}`);
        }
      }

      const isAllowed =
        Boolean(requestOrigin) &&
        requestOrigin !== '*' &&
        allowedOrigins.has(requestOrigin);

      callback(null, {
        origin: isAllowed ? requestOrigin : false,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'X-Session-Id'],
        optionsSuccessStatus: 204,
      });
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', createHealthRouter({ env, storageService }));
  app.use('/api', createPortfolioRouter({ portfolioService }));
  app.use('/api/ai-showcase', createAiShowcaseRouter({ portfolioService }));
  app.use(
    '/api/analytics',
    createAnalyticsRouter({ analyticsService, analyticsRateLimiter })
  );
  app.use(
    '/api/contact',
    createContactRouter({ contactService, contactRateLimiter })
  );

  app.use(notFoundHandler);
  app.use(createErrorHandler({ nodeEnv: env.nodeEnv }));

  return app;
}

export const app = createApp();
export default app;
