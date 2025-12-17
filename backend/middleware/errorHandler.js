import { AppError } from '../lib/errors.js';
import { formatErrorResponse } from '../lib/errors.js';

/**
 * Global error handling middleware
 */
export function errorHandler(err, req, res, next) {
  // Default to 500 if status code not set
  const statusCode = err.statusCode || err.status || 500;
  
  // Format error response
  const errorResponse = formatErrorResponse(err, process.env.NODE_ENV === 'development');
  
  // Log error (in production, use proper logging service)
  if (statusCode >= 500) {
    console.error('Server Error:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
      ip: req.ip,
      timestamp: new Date().toISOString(),
    });
  } else {
    // Log client errors at a lower level
    console.warn('Client Error:', {
      message: err.message,
      statusCode,
      url: req.url,
      method: req.method,
    });
  }
  
  res.status(statusCode).json(errorResponse);
}

/**
 * Async error handler wrapper - wraps async route handlers to catch errors
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req, res, next) {
  const error = new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404, 'ROUTE_NOT_FOUND');
  next(error);
}

