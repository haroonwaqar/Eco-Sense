/**
 * Custom error classes for better error handling
 */

/**
 * Base application error
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, code = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * API-related errors
 */
export class APIError extends AppError {
  constructor(message, statusCode = 502, apiName = 'External API') {
    super(`${apiName} error: ${message}`, statusCode, 'API_ERROR');
    this.apiName = apiName;
  }
}

/**
 * Validation errors
 */
export class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, 400, 'VALIDATION_ERROR');
    this.field = field;
  }
}

/**
 * Not found errors
 */
export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.resource = resource;
  }
}

/**
 * Rate limit errors
 */
export class RateLimitError extends AppError {
  constructor(message = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

/**
 * Database errors
 */
export class DatabaseError extends AppError {
  constructor(message, originalError = null) {
    super(`Database error: ${message}`, 500, 'DATABASE_ERROR');
    this.originalError = originalError;
  }
}

/**
 * Convert error to API response format
 */
export function formatErrorResponse(error, includeStackTrace = false) {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  // Operational errors (expected errors)
  if (error.isOperational) {
    return {
      success: false,
      error: error.message,
      code: error.code || 'ERROR',
      ...(error.field && { field: error.field }),
      ...(isDevelopment && includeStackTrace && { stack: error.stack }),
    };
  }
  
  // Unexpected errors
  return {
    success: false,
    error: isDevelopment ? error.message : 'An unexpected error occurred',
    code: 'INTERNAL_ERROR',
    ...(isDevelopment && includeStackTrace && { 
      stack: error.stack,
      details: error.message,
    }),
  };
}

