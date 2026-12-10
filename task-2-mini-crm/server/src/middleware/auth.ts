import type { NextFunction, Request, Response } from 'express';
import { getFirebaseAuth } from '../config/firebase.js';
import type { AuthenticatedUser } from '../types/lead.js';
import { AppError } from './errorHandler.js';

export interface TokenVerifier {
  verifyIdToken(token: string): Promise<{ uid: string; email?: string; name?: string }>;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function createAuthMiddleware(verifier?: TokenVerifier) {
  return async function authenticateRequest(
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next(new AppError(401, 'UNAUTHORIZED', 'Missing or malformed Authorization header'));
        return;
      }

      const token = authHeader.slice('Bearer '.length).trim();
      if (!token) {
        next(new AppError(401, 'UNAUTHORIZED', 'Bearer token is empty'));
        return;
      }

      const tokenVerifier: TokenVerifier = verifier ?? getFirebaseAuth();
      const decoded = await tokenVerifier.verifyIdToken(token);

      if (!decoded?.uid) {
        next(new AppError(401, 'UNAUTHORIZED', 'Invalid authentication token'));
        return;
      }

      req.user = {
        uid: decoded.uid,
        email: decoded.email || '',
        name: decoded.name || decoded.email || 'CRM User',
      };
      next();
    } catch (error) {
      if (error instanceof Error && error.message.includes('Firebase Admin SDK is not configured')) {
        next(new AppError(503, 'FIREBASE_NOT_CONFIGURED', error.message));
        return;
      }
      next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired authentication token'));
    }
  };
}
