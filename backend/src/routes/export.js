import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import { createExportController } from '../controllers/exportController.js';

export const createExportRouter = ({ auth, limiter, upload, ...deps }) => {
  const router = Router();
  router.post(
    '/',
    auth,
    limiter,
    upload.single('video'),
    asyncHandler(createExportController(deps)),
  );
  return router;
};
