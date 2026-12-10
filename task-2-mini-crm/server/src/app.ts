import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getEnv } from './config/env.js';
import { createAuthMiddleware, type TokenVerifier } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createDashboardRouter } from './routes/dashboardRoutes.js';
import { createHealthRouter } from './routes/healthRoutes.js';
import { createLeadRouter } from './routes/leadRoutes.js';
import { FirestoreLeadRepository, type LeadRepository } from './services/leadRepository.js';
import { LeadService } from './services/leadService.js';

export interface AppDependencies {
  tokenVerifier?: TokenVerifier;
  leadRepository?: LeadRepository;
  enableLogging?: boolean;
}

export function createApp(deps: AppDependencies = {}): Express {
  const app = express();
  const env = getEnv();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow non-browser clients (curl, server-to-server, Supertest) and configured origins
        if (!origin || env.clientOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (deps.enableLogging ?? env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  const repository = deps.leadRepository ?? new FirestoreLeadRepository();
  const leadService = new LeadService(repository);
  const authenticate = createAuthMiddleware(deps.tokenVerifier);

  app.use('/api/health', createHealthRouter());
  app.use('/api/leads', authenticate, createLeadRouter(leadService));
  app.use('/api/dashboard', authenticate, createDashboardRouter(leadService));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
