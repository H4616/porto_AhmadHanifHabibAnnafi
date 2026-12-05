import { ZodError } from 'zod';

/**
 * Structured HTTP error carrying standard API envelope metadata.
 */
export class AppError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Maps Zod v4 validation issues into API error detail entries.
 */
export function formatZodIssues(issues = []) {
  return issues.map((issue) => ({
    field: Array.isArray(issue.path) && issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
    code: issue.code,
  }));
}

/**
 * Sends a standard success envelope response.
 */
export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}

function sendError(res, statusCode, code, message, details = []) {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details,
    },
  });
}

/**
 * Express middleware handling unmatched routes with a standard NOT_FOUND envelope.
 */
export function notFoundHandler(req, _res, next) {
  next(
    new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`)
  );
}

/**
 * Global Express 5 error handler normalizing validation, parsing, and runtime errors.
 */
export function createErrorHandler({ nodeEnv = 'development' } = {}) {
  return function errorHandler(err, _req, res, _next) {
    if (err instanceof AppError) {
      return sendError(res, err.statusCode, err.code, err.message, err.details);
    }

    if (err instanceof ZodError) {
      return sendError(
        res,
        400,
        'VALIDATION_ERROR',
        'Request validation failed',
        formatZodIssues(err.issues)
      );
    }

    if (
      err?.type === 'entity.parse.failed' ||
      (err instanceof SyntaxError && err.status === 400 && 'body' in err)
    ) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Malformed JSON request body', []);
    }

    if (err?.type === 'entity.too.large') {
      return sendError(res, 413, 'VALIDATION_ERROR', 'Request payload exceeds size limit', []);
    }

    if (nodeEnv !== 'test') {
      console.error('[portfolio-api] Unhandled error:', err);
    }

    const message =
      nodeEnv === 'production'
        ? 'Internal server error'
        : err?.message || 'Internal server error';

    return sendError(res, 500, 'INTERNAL_ERROR', message, []);
  };
}

export const errorHandler = createErrorHandler();
