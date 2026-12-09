import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import { createTranscribeController } from '../controllers/transcribeController.js';

export const createTranscribeRouter = ({ auth, limiter, upload, ...deps }) => {
  const router = Router();
  router.post(
    '/',
    auth,
    limiter,
    upload.single('video'),
    asyncHandler(createTranscribeController(deps)),
  );
  return router;
};
