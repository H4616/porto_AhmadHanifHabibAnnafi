import { Router } from 'express';
import { sendSuccess } from '../middleware/errorHandler.js';

/**
 * Creates router for CV portfolio profile, curated projects, and skills matrix.
 */
export function createPortfolioRouter({ portfolioService }) {
  const router = Router();

  router.get('/portfolio', (req, res) => {
    sendSuccess(res, portfolioService.getPortfolio(req.query.lang));
  });

  router.get('/projects', (req, res) => {
    const projects = portfolioService.getProjects(
      req.query.category,
      req.query.lang
    );
    sendSuccess(res, projects);
  });

  router.get('/projects/:slug', (req, res) => {
    const project = portfolioService.getProjectBySlug(
      req.params.slug,
      req.query.lang
    );
    sendSuccess(res, project);
  });

  router.get('/skills/matrix', async (req, res) => {
    const matrix = await portfolioService.getSkillsMatrix(req.query.lang);
    sendSuccess(res, matrix);
  });

  return router;
}
