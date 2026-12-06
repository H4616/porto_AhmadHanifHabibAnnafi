import { z } from 'zod';
import { portfolioData } from '../data/portfolioData.js';
import { PROJECT_CATEGORIES, projectShowcases } from '../data/projectShowcases.js';
import * as skillsMatrixModule from '../data/skillsMatrixData.js';
import * as aiShowcaseModule from '../data/aiShowcaseData.js';
import { AppError, formatZodIssues } from '../middleware/errorHandler.js';

const categoryQuerySchema = z.enum(PROJECT_CATEGORIES);
const langQuerySchema = z.enum(['en', 'id']);

const PROJECT_SLUG_ALIASES = {
  'arff-injourney-yia': 'safire-arff-yia',
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function mergeLocalizedArrays(baseArr, overrideArr) {
  if (overrideArr.length === 0) {
    return [];
  }

  const allPrimitives = overrideArr.every(
    (item) => item === null || typeof item !== 'object'
  );
  if (allPrimitives) {
    return overrideArr.slice();
  }

  const baseById = new Map(
    baseArr
      .filter((item) => isPlainObject(item) && item.id !== undefined)
      .map((item) => [item.id, item])
  );

  return overrideArr.map((overrideItem, idx) => {
    if (!isPlainObject(overrideItem)) {
      return overrideItem;
    }
    const matchedBase =
      overrideItem.id !== undefined ? baseById.get(overrideItem.id) : baseArr[idx];
    if (isPlainObject(matchedBase)) {
      return mergeLocalized(matchedBase, overrideItem);
    }
    return applyLocalization(overrideItem, 'id');
  });
}

function mergeLocalized(base, override) {
  if (Array.isArray(base) && Array.isArray(override)) {
    return mergeLocalizedArrays(base, override);
  }
  if (isPlainObject(base) && isPlainObject(override)) {
    const merged = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (key === 'translations') {
        continue;
      }
      if (value === undefined) {
        continue;
      }
      merged[key] =
        key in base ? mergeLocalized(base[key], value) : applyLocalization(value, 'id');
    }
    return merged;
  }
  return structuredClone(override);
}

/**
 * Recursively applies localized translations for `lang` and strips raw `translations` metadata.
 */
export function applyLocalization(node, lang = 'en') {
  if (Array.isArray(node)) {
    return node.map((item) => applyLocalization(item, lang));
  }
  if (!isPlainObject(node)) {
    return node;
  }

  const { translations, ...rest } = node;
  const localizedRest = {};
  for (const [key, value] of Object.entries(rest)) {
    localizedRest[key] = applyLocalization(value, lang);
  }

  if (lang === 'id' && isPlainObject(translations?.id)) {
    return mergeLocalized(localizedRest, translations.id);
  }

  return localizedRest;
}

function parseLang(rawLang) {
  const input =
    rawLang === undefined || rawLang === ''
      ? 'en'
      : String(rawLang).trim().toLowerCase();
  const parsed = langQuerySchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Invalid language parameter. Supported values: en, id',
      formatZodIssues(parsed.error.issues)
    );
  }
  return parsed.data;
}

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
    getPortfolio(rawLang) {
      const lang = parseLang(rawLang);
      return applyLocalization(portfolioData, lang);
    },

    getProjects(rawCategory, rawLang) {
      const lang = parseLang(rawLang);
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

      const items =
        parsed.data === 'all'
          ? projectShowcases
          : projectShowcases.filter((project) => project.category === parsed.data);

      return applyLocalization(items, lang);
    },

    getProjectBySlug(slug, rawLang) {
      const lang = parseLang(rawLang);
      const normalized = String(slug || '').trim();
      const canonicalSlug = PROJECT_SLUG_ALIASES[normalized] ?? normalized;
      const project = projectShowcases.find((item) => item.slug === canonicalSlug);
      if (!project) {
        throw new AppError(404, 'NOT_FOUND', `Project "${normalized}" not found`);
      }
      return applyLocalization(project, lang);
    },

    async getSkillsMatrix(rawLang) {
      const lang = parseLang(rawLang);
      const matrix = await loadSkillsMatrix();
      return applyLocalization(matrix, lang);
    },

    async getAiShowcasePipeline(rawLang) {
      const lang = parseLang(rawLang);
      const pipeline = await loadAiShowcase();
      return applyLocalization(pipeline, lang);
    },
  };
}
