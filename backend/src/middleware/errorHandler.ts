import { Request, Response, NextFunction } from 'express';

export interface ErrorDetail {
  field?: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    public message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: ErrorDetail[]
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandlerMiddleware(
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isAppError = err instanceof AppError;

  const statusCode = isAppError ? err.statusCode : 500;
  const code = isAppError ? err.code : 'INTERNAL_SERVER_ERROR';
  const message = isAppError ? err.message : 'An unexpected error occurred';
  const details = isAppError ? err.details : undefined;

  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
      statusCode,
      code,
      message,
      path: req.path,
      method: req.method,
      error: err instanceof Error ? err.stack : String(err),
    })
  );

  res.status(statusCode).json({
    error: message,
    code,
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
    ...(details && { details }),
  });
}
