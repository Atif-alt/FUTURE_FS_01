import { Router } from 'express';
import { createDashboardController } from '../controllers/dashboardController.js';
import type { LeadService } from '../services/leadService.js';

export function createDashboardRouter(leadService: LeadService): Router {
  const router = Router();
  const controller = createDashboardController(leadService);

  router.get('/stats', controller.getStats);

  return router;
}
