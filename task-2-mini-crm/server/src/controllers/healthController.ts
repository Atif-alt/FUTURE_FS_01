import type { Request, Response } from 'express';
import { isFirebaseAdminConfigured } from '../config/firebase.js';

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'leadflow-crm-api',
    timestamp: new Date().toISOString(),
    firebaseConfigured: isFirebaseAdminConfigured(),
  });
}
