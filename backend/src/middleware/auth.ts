import { Request, Response, NextFunction } from 'express';
import { jwtUtils } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: 'Founder' | 'General Manager' | 'Worker';
        departmentId?: string;
      };
    }
  }
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Missing or invalid authorization header',
      code: 'AUTH_MISSING',
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix

  try {
    const decoded = jwtUtils.verify(token);
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      departmentId: decoded.departmentId,
    };
    next();
  } catch (error) {
    res.status(401).json({
      error: 'Invalid or expired token',
      code: 'AUTH_INVALID',
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    });
  }
}
