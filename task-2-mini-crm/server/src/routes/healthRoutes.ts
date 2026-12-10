import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';

export function createHealthRouter(): Router {
  const router = Router();
  router.get('/', getHealth);
  return router;
}
