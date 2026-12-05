import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const CONFIG_DIR = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = path.resolve(CONFIG_DIR, '..', '..');
const WORKSPACE_ROOT = path.resolve(SERVER_ROOT, '..');

function loadDotenvFiles() {
  const candidates = [
    path.join(SERVER_ROOT, '.env'),
    path.join(WORKSPACE_ROOT, '.env'),
  ];

  for (const envPath of candidates) {
    if (existsSync(envPath)) {
      dotenv.config({ path: envPath, quiet: true });
    }
  }
}

loadDotenvFiles();

function parsePort(rawPort) {
  const value = rawPort ?? 5000;
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT value: "${value}". Must be an integer between 1 and 65535.`);
  }
  return parsed;
}

function parseCorsOrigins(rawOrigins, nodeEnv, isVercel) {
  const defaultOrigins = isVercel
    ? ''
    : 'http://localhost:5173,http://127.0.0.1:5173';
  const raw = typeof rawOrigins === 'string' ? rawOrigins : defaultOrigins;
  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (nodeEnv === 'production') {
    if (origins.includes('*')) {
      throw new Error('Invalid CORS_ORIGIN: wildcard "*" is forbidden in production.');
    }
    if (!isVercel && origins.length === 0) {
      throw new Error('Invalid CORS_ORIGIN: at least one explicit origin is required in production.');
    }
  }

  return origins;
}

function normalizeVercelOrigin(rawHostOrUrl) {
  if (typeof rawHostOrUrl !== 'string') {
    return null;
  }
  const trimmed = rawHostOrUrl.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '*') {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function collectVercelOrigins(overrides = {}) {
  const rawEntries = [
    overrides.vercelUrl ?? process.env.VERCEL_URL,
    overrides.vercelProjectProductionUrl ?? process.env.VERCEL_PROJECT_PRODUCTION_URL,
    overrides.vercelBranchUrl ?? process.env.VERCEL_BRANCH_URL,
  ];

  const unique = new Set();
  for (const entry of rawEntries) {
    const normalized = normalizeVercelOrigin(entry);
    if (normalized) {
      unique.add(normalized);
    }
  }
  return Array.from(unique);
}

function parseWebhookUrl(rawUrl) {
  if (rawUrl === undefined || rawUrl === null) {
    return null;
  }
  const trimmed = String(rawUrl).trim();
  if (!trimmed) {
    return null;
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid CONTACT_WEBHOOK_URL: "${trimmed}" is not a valid URL.`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Invalid CONTACT_WEBHOOK_URL: only http:// and https:// URLs are allowed.');
  }
  return parsed.toString();
}

/**
 * Loads and validates runtime configuration for local Node and Vercel Serverless runtimes.
 */
export function loadEnv(overrides = {}) {
  const isVercel =
    typeof overrides.isVercel === 'boolean'
      ? overrides.isVercel
      : (overrides.vercel ?? process.env.VERCEL) === '1' ||
        Boolean(overrides.vercelEnv ?? process.env.VERCEL_ENV);

  const nodeEnv = String(overrides.nodeEnv ?? process.env.NODE_ENV ?? 'development').trim();
  const port = parsePort(overrides.port ?? process.env.PORT ?? 5000);
  const corsOrigins = parseCorsOrigins(
    overrides.corsOrigin ?? process.env.CORS_ORIGIN,
    nodeEnv,
    isVercel
  );
  const vercelOrigins = collectVercelOrigins(overrides);

  const explicitStorageDir = overrides.storageDir ?? process.env.STORAGE_DIR;
  const storageDir =
    isVercel && !explicitStorageDir
      ? path.join(os.tmpdir(), 'portfolio-storage')
      : path.resolve(SERVER_ROOT, String(explicitStorageDir ?? './storage'));

  const storageMode = isVercel ? 'ephemeral-tmp' : 'local-fs';
  const contactWebhookUrl = parseWebhookUrl(
    overrides.contactWebhookUrl ?? process.env.CONTACT_WEBHOOK_URL
  );

  return {
    nodeEnv,
    isVercel,
    port,
    corsOrigins,
    vercelOrigins,
    storageDir,
    storageMode,
    contactWebhookUrl,
    serviceName: 'portfolio-api',
    version: '1.0.0',
  };
}

export const env = loadEnv();
export default env;
