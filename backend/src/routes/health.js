import { Router } from 'express';
import { createHealthController } from '../controllers/healthController.js';

export const createHealthRouter = (deps) => {
  const router = Router();
  router.get('/', createHealthController(deps));
  return router;
};
