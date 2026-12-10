import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import type { LeadService } from '../services/leadService.js';

export function createDashboardController(leadService: LeadService) {
  return {
    getStats: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required');
        }
        const stats = await leadService.getDashboardStats(req.user);
        res.status(200).json({ stats });
      } catch (err) {
        next(err);
      }
    },
  };
}
