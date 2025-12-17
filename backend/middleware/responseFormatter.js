/**
 * Response formatting middleware
 * Provides consistent API response structure
 */

/**
 * Success response formatter
 */
export function formatSuccessResponse(data, message = null, metadata = {}) {
  return {
    success: true,
    data,
    ...(message && { message }),
    ...metadata,
  };
}

/**
 * Middleware to add response formatting helpers to response object
 */
export function responseFormatter(req, res, next) {
  // Add helper methods to response object
  res.success = function(data, message = null, statusCode = 200, metadata = {}) {
    return res.status(statusCode).json(formatSuccessResponse(data, message, metadata));
  };
  
  res.created = function(data, message = 'Resource created successfully') {
    return res.status(201).json(formatSuccessResponse(data, message));
  };
  
  res.noContent = function() {
    return res.status(204).send();
  };
  
  next();
}

