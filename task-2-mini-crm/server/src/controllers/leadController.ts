import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import type { LeadService } from '../services/leadService.js';
import {
  createLeadSchema,
  createNoteSchema,
  leadQuerySchema,
  updateFollowUpSchema,
  updateLeadSchema,
} from '../validators/leadValidator.js';

function getAuthenticatedUser(req: Request) {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required');
  }
  return req.user;
}

export function createLeadController(leadService: LeadService) {
  return {
    listLeads: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const query = leadQuerySchema.parse(req.query);
        const result = await leadService.listLeads(user, query);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },

    getLeadById: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const lead = await leadService.getLeadById(user, req.params.id);
        res.status(200).json({ lead });
      } catch (err) {
        next(err);
      }
    },

    createLead: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const input = createLeadSchema.parse(req.body);
        const lead = await leadService.createLead(user, input);
        res.status(201).json({ lead });
      } catch (err) {
        next(err);
      }
    },

    updateLead: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const input = updateLeadSchema.parse(req.body);
        const lead = await leadService.updateLead(user, req.params.id, input);
        res.status(200).json({ lead });
      } catch (err) {
        next(err);
      }
    },

    updateFollowUp: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const input = updateFollowUpSchema.parse(req.body);
        const lead = await leadService.updateLead(user, req.params.id, input);
        res.status(200).json({ lead });
      } catch (err) {
        next(err);
      }
    },

    deleteLead: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        await leadService.deleteLead(user, req.params.id);
        res.status(200).json({
          message: 'Lead deleted successfully',
          id: req.params.id,
        });
      } catch (err) {
        next(err);
      }
    },

    listNotes: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const notes = await leadService.listNotes(user, req.params.id);
        res.status(200).json({ notes });
      } catch (err) {
        next(err);
      }
    },

    addNote: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = getAuthenticatedUser(req);
        const { content } = createNoteSchema.parse(req.body);
        const note = await leadService.addNote(user, req.params.id, content);
        res.status(201).json({ note });
      } catch (err) {
        next(err);
      }
    },
  };
}
