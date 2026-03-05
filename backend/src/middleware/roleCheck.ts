import { Request, Response, NextFunction } from 'express';

export function roleCheckMiddleware(
  requiredRoles: ('Founder' | 'General Manager' | 'Worker')[]
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'User not authenticated',
        code: 'AUTH_REQUIRED',
        requestId: req.requestId,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!requiredRoles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Insufficient permissions',
        code: 'FORBIDDEN',
        requestId: req.requestId,
        timestamp: new Date().toISOString(),
        details: {
          userRole: req.user.role,
          requiredRoles,
        },
      });
      return;
    }

    next();
  };
}

// Convenience exports for common role checks
export const onlyFounder = roleCheckMiddleware(['Founder']);
export const onlyGM = roleCheckMiddleware(['General Manager']);
export const onlyFounderOrGM = roleCheckMiddleware(['Founder', 'General Manager']);
export const forbidWorker = roleCheckMiddleware(['Founder', 'General Manager']);
