import { Router } from 'express';
import { createLeadController } from '../controllers/leadController.js';
import type { LeadService } from '../services/leadService.js';

export function createLeadRouter(leadService: LeadService): Router {
  const router = Router();
  const controller = createLeadController(leadService);

  router.get('/', controller.listLeads);
  router.post('/', controller.createLead);
  router.get('/:id', controller.getLeadById);
  router.put('/:id', controller.updateLead);
  router.patch('/:id/follow-up', controller.updateFollowUp);
  router.delete('/:id', controller.deleteLead);
  router.get('/:id/notes', controller.listNotes);
  router.post('/:id/notes', controller.addNote);

  return router;
}
