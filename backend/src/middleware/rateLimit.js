import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

export const createJobLimiter = ({ rateLimitPerMinute }) =>
  rateLimit({
    windowMs: 60 * 1000,
    limit: rateLimitPerMinute,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) =>
      req.user?.uid && req.user.uid !== 'local' ? `uid:${req.user.uid}` : ipKeyGenerator(req.ip),
    handler: (_req, res) => res.status(429).json({ error: 'rate_limited' }),
  });
