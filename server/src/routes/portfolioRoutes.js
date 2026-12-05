import { Router } from 'express';
import { sendSuccess } from '../middleware/errorHandler.js';

/**
 * Creates router for CV portfolio profile, curated projects, and skills matrix.
 */
export function createPortfolioRouter({ portfolioService }) {
  const router = Router();

  router.get('/portfolio', (_req, res) => {
    sendSuccess(res, portfolioService.getPortfolio());
  });

  router.get('/projects', (req, res) => {
    const projects = portfolioService.getProjects(req.query.category);
    sendSuccess(res, projects);
  });

  router.get('/projects/:slug', (req, res) => {
    const project = portfolioService.getProjectBySlug(req.params.slug);
    sendSuccess(res, project);
  });

  router.get('/skills/matrix', async (_req, res) => {
    const matrix = await portfolioService.getSkillsMatrix();
    sendSuccess(res, matrix);
  });

  return router;
}
