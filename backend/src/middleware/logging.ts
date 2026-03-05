import { Request, Response, NextFunction } from 'express';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    const { method, originalUrl } = req;

    // Skip logging for health checks to avoid noise
    if (originalUrl === '/api/health') return next();

    res.on('finish', () => {
        const duration = Date.now() - start;
        const statusCode = res.statusCode;
        const reqId = req.requestId || 'unknown';
        const color = statusCode >= 500 ? '\x1b[31m' : statusCode >= 400 ? '\x1b[33m' : '\x1b[32m';
        const reset = '\x1b[0m';

        console.log(`[REQ:${reqId}] ${method} ${originalUrl} ${color}${statusCode}${reset} - ${duration}ms`);
    });

    next();
};
