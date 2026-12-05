import { z } from 'zod';
import { portfolioData } from '../data/portfolioData.js';
import { PROJECT_CATEGORIES, projectShowcases } from '../data/projectShowcases.js';
import * as skillsMatrixModule from '../data/skillsMatrixData.js';
import * as aiShowcaseModule from '../data/aiShowcaseData.js';
import { AppError, formatZodIssues } from '../middleware/errorHandler.js';

const categoryQuerySchema = z.enum(PROJECT_CATEGORIES);

const PROJECT_SLUG_ALIASES = {
  'arff-injourney-yia': 'safire-arff-yia',
};

async function defaultLoadSkillsMatrix() {
  return skillsMatrixModule.skillsMatrixData ?? skillsMatrixModule.default;
}

async function defaultLoadAiShowcase() {
  return aiShowcaseModule.aiShowcaseData ?? aiShowcaseModule.default;
}

/**
 * Creates the portfolio read service covering CV data, projects, skills matrix, and AI pipeline.
 */
export function createPortfolioService({
  loadSkillsMatrix = defaultLoadSkillsMatrix,
  loadAiShowcase = defaultLoadAiShowcase,
} = {}) {
  return {
    getPortfolio() {
      return portfolioData;
    },

    getProjects(rawCategory) {
      const categoryInput =
        rawCategory === undefined || rawCategory === '' ? 'all' : rawCategory;
      const parsed = categoryQuerySchema.safeParse(categoryInput);
      if (!parsed.success) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          'Invalid project category filter',
          formatZodIssues(parsed.error.issues)
        );
      }

      if (parsed.data === 'all') {
        return projectShowcases;
      }

      return projectShowcases.filter((project) => project.category === parsed.data);
    },

    getProjectBySlug(slug) {
      const normalized = String(slug || '').trim();
      const canonicalSlug = PROJECT_SLUG_ALIASES[normalized] ?? normalized;
      const project = projectShowcases.find((item) => item.slug === canonicalSlug);
      if (!project) {
        throw new AppError(404, 'NOT_FOUND', `Project "${normalized}" not found`);
      }
      return project;
    },

    async getSkillsMatrix() {
      return loadSkillsMatrix();
    },

    async getAiShowcasePipeline() {
      return loadAiShowcase();
    },
  };
}
