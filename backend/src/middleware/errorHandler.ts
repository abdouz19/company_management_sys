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
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isAppError = err instanceof AppError;

  let statusCode = isAppError ? err.statusCode : (err.status || err.statusCode || 500);
  let code = isAppError ? err.code : (typeof err.code === 'string' ? err.code : 'INTERNAL_SERVER_ERROR');

  // Handle Mongoose errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    code = 'CAST_ERROR';
  }

  // Only reveal the actual error message to the client if it's an expected client error (< 500)
  const message = isAppError ? err.message : (statusCode < 500 && err.message ? err.message : 'An unexpected error occurred');

  const details = isAppError ? err.details : (err.errors ? Object.values(err.errors).map((e: any) => ({ field: e.path, message: e.message })) : err.details);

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
