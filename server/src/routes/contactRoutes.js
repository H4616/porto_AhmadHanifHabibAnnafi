import { Router } from 'express';
import { sendSuccess } from '../middleware/errorHandler.js';

/**
 * Creates router for rate-limited and sanitized contact form submissions.
 */
export function createContactRouter({ contactService, contactRateLimiter }) {
  const router = Router();

  router.post('/', contactRateLimiter, async (req, res) => {
    const submission = await contactService.submitContact(req.body);
    sendSuccess(res, submission, 201);
  });

  return router;
}
