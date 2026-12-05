import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { projectShowcases } from '../data/projectShowcases.js';
import { AppError, formatZodIssues } from '../middleware/errorHandler.js';

const ANALYTICS_FILE = 'analytics.json';
const MESSAGES_FILE = 'messages.json';

function sanitizeSingleLine(value) {
  return value
    .replace(/<\/?[a-zA-Z!/?][^>]*>?/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}

const analyticsEventSchema = z.object({
  sessionId: z
    .string()
    .transform((v) => sanitizeSingleLine(v))
    .pipe(z.string().min(1).max(64)),
  eventType: z.enum([
    'page_view',
    'section_view',
    'project_select',
    'domain_focus',
    '3d_toggle',
    'ai_stage_select',
  ]),
  target: z
    .string()
    .transform((v) => sanitizeSingleLine(v))
    .pipe(z.string().min(1).max(80)),
  metadata: z
    .object({
      mode: z.enum(['3d', '2d']).optional(),
      category: z
        .string()
        .transform((v) => sanitizeSingleLine(v))
        .pipe(z.string().min(1).max(50))
        .optional(),
    })
    .optional(),
});

const projectTitleBySlug = new Map(
  projectShowcases.map((project) => [project.slug, project.title])
);
if (projectTitleBySlug.has('safire-arff-yia')) {
  projectTitleBySlug.set(
    'arff-injourney-yia',
    projectTitleBySlug.get('safire-arff-yia')
  );
}

/**
 * Creates the analytics ingestion and non-PII summary service.
 */
export function createAnalyticsService(storageService) {
  function resolveMode(event) {
    const metaMode = event?.metadata?.mode;
    if (metaMode === '3d' || metaMode === '2d') {
      return metaMode;
    }

    if (event?.eventType === '3d_toggle') {
      const normalizedTarget = String(event.target || '').toLowerCase();
      if (normalizedTarget === '3d' || normalizedTarget === 'interactive3d') {
        return '3d';
      }
      if (normalizedTarget === '2d' || normalizedTarget === 'reduced2d') {
        return '2d';
      }
    }

    return null;
  }

  return {
    async recordEvent(rawPayload) {
      const payload =
        rawPayload && typeof rawPayload === 'object' && !Array.isArray(rawPayload)
          ? rawPayload
          : {};
      const parsed = analyticsEventSchema.safeParse(payload);

      if (!parsed.success) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          'Invalid analytics event payload',
          formatZodIssues(parsed.error.issues)
        );
      }

      const eventRecord = {
        id: randomUUID(),
        sessionId: parsed.data.sessionId,
        eventType: parsed.data.eventType,
        target: parsed.data.target,
        metadata: parsed.data.metadata ?? {},
        createdAt: new Date().toISOString(),
      };

      await storageService.updateJson(
        ANALYTICS_FILE,
        { events: [] },
        (current) => {
          const events = Array.isArray(current?.events) ? current.events : [];
          return {
            events: [...events, eventRecord],
          };
        }
      );

      return eventRecord;
    },

    async getSummary() {
      const [analyticsStore, messagesStore] = await Promise.all([
        storageService.readJson(ANALYTICS_FILE, { events: [] }),
        storageService.readJson(MESSAGES_FILE, { messages: [] }),
      ]);

      const events = Array.isArray(analyticsStore?.events)
        ? analyticsStore.events
        : [];
      const messages = Array.isArray(messagesStore)
        ? messagesStore
        : Array.isArray(messagesStore?.messages)
          ? messagesStore.messages
          : [];

      const uniqueSessions = new Set();
      const sectionEngagement = {};
      const projectCounts = new Map();
      let totalViews = 0;
      let interactive3D = 0;
      let reduced2D = 0;

      for (const event of events) {
        if (event?.sessionId) {
          uniqueSessions.add(event.sessionId);
        }

        if (event?.eventType === 'page_view') {
          totalViews += 1;
        }

        if (event?.eventType === 'section_view' && event?.target) {
          sectionEngagement[event.target] =
            (sectionEngagement[event.target] ?? 0) + 1;
        }

        if (event?.eventType === 'project_select' && event?.target) {
          projectCounts.set(
            event.target,
            (projectCounts.get(event.target) ?? 0) + 1
          );
        }

        const mode = resolveMode(event);
        if (mode === '3d') {
          interactive3D += 1;
        } else if (mode === '2d') {
          reduced2D += 1;
        }
      }

      const topProjects = Array.from(projectCounts.entries())
        .map(([slug, count]) => ({
          slug,
          title: projectTitleBySlug.get(slug) ?? slug,
          count,
        }))
        .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug))
        .slice(0, 8);

      // Only return aggregate message count; never expose message content or sender PII.
      return {
        totalViews,
        uniqueSessions: uniqueSessions.size,
        sectionEngagement,
        topProjects,
        modeUsage: {
          interactive3D,
          reduced2D,
        },
        totalMessages: messages.length,
      };
    },
  };
}
