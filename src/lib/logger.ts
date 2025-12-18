/**
 * Logging utilities for Lambda handlers
 */

export interface LogContext {
  requestId: string;
  functionName?: string;
  path?: string;
  method?: string;
}

let currentContext: LogContext = { requestId: 'unknown' };

/**
 * Sets the current logging context
 */
export function setLogContext(context: LogContext): void {
  currentContext = context;
}

/**
 * Logs an info message
 */
export function logInfo(message: string, data?: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      level: 'INFO',
      message,
      ...currentContext,
      ...data,
      timestamp: new Date().toISOString(),
    })
  );
}

/**
 * Logs an error message
 */
export function logError(message: string, error?: Error, data?: Record<string, unknown>): void {
  console.error(
    JSON.stringify({
      level: 'ERROR',
      message,
      ...currentContext,
      ...data,
      error: error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : undefined,
      timestamp: new Date().toISOString(),
    })
  );
}

/**
 * Logs a warning message
 */
export function logWarn(message: string, data?: Record<string, unknown>): void {
  console.warn(
    JSON.stringify({
      level: 'WARN',
      message,
      ...currentContext,
      ...data,
      timestamp: new Date().toISOString(),
    })
  );
}
