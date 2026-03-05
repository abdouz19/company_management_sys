import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middleware/requestId';
import { authMiddleware } from './middleware/auth';
import { errorHandlerMiddleware } from './middleware/errorHandler';
import { requestLogger } from './middleware/logging';

import authRoutes from './api/routes/auth';
import dashboardRoutes from './api/routes/dashboard';
import insightsRoutes from './api/routes/insights';
import departmentRoutes from './api/routes/departments';
import memberRoutes from './api/routes/members';
import projectRoutes from './api/routes/projects';
import resourceRoutes from './api/routes/resources';
import sprintRoutes from './api/routes/sprints';
import { sprintTaskRouter, taskRouter } from './api/routes/tasks';

export function createApp(): Express {
  const app = express();

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS middleware
  const allowedOrigins = [
    process.env.CORS_ORIGIN || 'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174'
  ];

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  // Request ID middleware (first)
  app.use(requestIdMiddleware);

  // Request logging middleware
  app.use(requestLogger);

  // Health check route (no auth required)
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
    });
  });

  // Public routes (before auth middleware)
  app.use('/api/auth', authRoutes);


  // Auth middleware (for protected routes)
  app.use(authMiddleware);

  // Protected routes (after auth middleware)
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/insights', insightsRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/members', memberRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/projects', resourceRoutes);
  app.use('/api/projects/:projectId/sprints', sprintRoutes);
  app.use('/api/sprints/:sprintId/tasks', sprintTaskRouter);
  app.use('/api/tasks', taskRouter);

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
