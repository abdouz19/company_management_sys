import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middleware/requestId';
import { authMiddleware } from './middleware/auth';
import { errorHandlerMiddleware } from './middleware/errorHandler';

export function createApp(): Express {
  const app = express();

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS middleware
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    })
  );

  // Request ID middleware (first)
  app.use(requestIdMiddleware);

  // Health check route (no auth required)
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
    });
  });

  // Public routes (before auth middleware)
  // Auth routes will be mounted here (signup, login)

  // Auth middleware (for protected routes)
  app.use(authMiddleware);

  // Protected routes (after auth middleware)
  // Department, Member, Project routes will be mounted here

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      error: 'Route not found',
      code: 'NOT_FOUND',
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    });
  });

  // Error handler middleware (last)
  app.use(errorHandlerMiddleware);

  return app;
}
