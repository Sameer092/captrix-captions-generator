import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import { createFilesController } from '../controllers/filesController.js';

export const createFilesRouter = ({ auth, ...deps }) => {
  const router = Router();
  router.get('/outputs/:name', auth, asyncHandler(createFilesController(deps)));
  return router;
};
