import multer from 'multer';
import { ZodError } from 'zod';
import { UnsupportedMediaError } from './upload.js';

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export const notFound = (_req, res) => {
  res.status(404).json({ error: 'not_found' });
};

export const errorHandler = (err, _req, res, _next) => {
  if (res.headersSent) return;
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.code });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'invalid_input',
      fields: err.issues.slice(0, 10).map((i) => i.path.join('.')),
    });
  }
  if (err instanceof UnsupportedMediaError) {
    return res.status(415).json({ error: 'unsupported_media' });
  }
  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ error: err.code.toLowerCase() });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'body_too_large' });
  }
  if (err?.status === 400) {
    return res.status(400).json({ error: 'bad_request' });
  }
  console.error('[captrix] unhandled error:', err);
  res.status(500).json({ error: 'internal_error' });
};
