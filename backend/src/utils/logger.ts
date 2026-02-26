export interface AuditLogEntry {
  timestamp: string;
  userId?: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  roleOld?: string;
  roleNew?: string;
  details?: Record<string, any>;
}

export const logger = {
  audit(entry: AuditLogEntry): void {
    console.log(
      JSON.stringify({
        timestamp: entry.timestamp || new Date().toISOString(),
        userId: entry.userId,
        action: entry.action,
        resourceType: entry.resourceType,
        resourceId: entry.resourceId,
        roleOld: entry.roleOld,
        roleNew: entry.roleNew,
        ...(entry.details && { details: entry.details }),
      })
    );
  },

  info(message: string, context?: Record<string, any>): void {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'INFO',
        message,
        ...(context && context),
      })
    );
  },

  error(message: string, error?: Error, context?: Record<string, any>): void {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'ERROR',
        message,
        error: error?.message,
        stack: error?.stack,
        ...(context && context),
      })
    );
  },
};
