export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  code?: string;
  requestId: string;
  timestamp: string;
  details?: Array<{ field?: string; message: string }>;
}

export const responseBuilder = {
  success<T>(data: T, requestId: string): ApiResponse<T> {
    return {
      data,
      requestId,
      timestamp: new Date().toISOString(),
    };
  },

  error(
    error: string,
    code: string,
    requestId: string,
    details?: Array<{ field?: string; message: string }>
  ): ApiResponse {
    return {
      error,
      code,
      requestId,
      timestamp: new Date().toISOString(),
      ...(details && { details }),
    };
  },
};
