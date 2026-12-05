import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError, formatZodIssues } from '../middleware/errorHandler.js';

const MESSAGES_FILE = 'messages.json';
const WEBHOOK_TIMEOUT_MS = 3000;

function sanitizeText(value, { allowNewlines = false } = {}) {
  let cleaned = value
    .replace(/<\/?[a-zA-Z!/?][^>]*>?/g, '')
    .replace(/<[^>]*>/g, '');

  if (allowNewlines) {
    cleaned = cleaned
      .replace(/\r\n/g, '\n')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  } else {
    cleaned = cleaned.replace(/[\u0000-\u001F\u007F]/g, '');
  }

  return cleaned.trim();
}

const optionalCompanySchema = z.preprocess((val) => {
  if (val === undefined || val === null) {
    return undefined;
  }
  if (typeof val !== 'string') {
    return val;
  }
  const sanitized = sanitizeText(val);
  return sanitized === '' ? undefined : sanitized;
}, z.string().max(100).optional());

const contactPayloadSchema = z.object({
  name: z
    .string()
    .transform((v) => sanitizeText(v))
    .pipe(z.string().min(2).max(100)),
  email: z
    .string()
    .transform((v) => sanitizeText(v).toLowerCase())
    .pipe(z.string().max(150).pipe(z.email())),
  subject: z
    .string()
    .transform((v) => sanitizeText(v))
    .pipe(z.string().min(3).max(150)),
  company: optionalCompanySchema,
  inquiryType: z
    .enum(['hiring', 'collaboration', 'freelance', 'general'])
    .default('general'),
  message: z
    .string()
    .transform((v) => sanitizeText(v, { allowNewlines: true }))
    .pipe(z.string().min(10).max(2000)),
});

/**
 * Creates the contact inquiry validation, sanitization, atomic persistence, and optional webhook service.
 */
export function createContactService(
  storageService,
  { contactWebhookUrl = null, fetchImpl = globalThis.fetch } = {}
) {
  async function notifyWebhook(record) {
    if (!contactWebhookUrl || typeof fetchImpl !== 'function') {
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

    try {
      await fetchImpl(contactWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'portfolio_contact_submitted',
          submission: record,
        }),
        signal: controller.signal,
      });
    } catch {
      // Optional webhook notification must never fail the contact submission response.
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    async submitContact(rawPayload) {
      const payload =
        rawPayload && typeof rawPayload === 'object' && !Array.isArray(rawPayload)
          ? rawPayload
          : {};
      const parsed = contactPayloadSchema.safeParse(payload);

      if (!parsed.success) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          'Invalid contact submission payload',
          formatZodIssues(parsed.error.issues)
        );
      }

      const record = {
        id: randomUUID(),
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        company: parsed.data.company ?? null,
        inquiryType: parsed.data.inquiryType,
        message: parsed.data.message,
        createdAt: new Date().toISOString(),
      };

      await storageService.updateJson(
        MESSAGES_FILE,
        { messages: [] },
        (current) => {
          const existing = Array.isArray(current)
            ? current
            : Array.isArray(current?.messages)
              ? current.messages
              : [];
          return {
            messages: [...existing, record],
          };
        }
      );

      await notifyWebhook(record);

      return {
        id: record.id,
        inquiryType: record.inquiryType,
        createdAt: record.createdAt,
        status: 'received',
      };
    },
  };
}
