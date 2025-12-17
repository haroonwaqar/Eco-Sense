import { RateLimitError } from '../lib/errors.js';
import { CONFIG } from '../lib/config.js';

/**
 * Simple in-memory rate limiter
 * For production, consider using Redis or express-rate-limit
 */
class RateLimiter {
  constructor(windowMs = CONFIG.RATE_LIMIT_WINDOW_MS) {
    this.windowMs = windowMs;
    this.buckets = new Map(); // ip -> { count, window }
    
    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Check if request is within rate limit
   * @param {string} identifier - Usually IP address
   * @param {number} limit - Maximum requests allowed in window
   * @returns {boolean} - True if within limit, false if exceeded
   */
  check(identifier, limit) {
    const now = Date.now();
    const bucket = this.buckets.get(identifier) || { count: 0, window: now };
    
    // Reset if window expired
    if (now - bucket.window > this.windowMs) {
      bucket.count = 0;
      bucket.window = now;
    }
    
    // Increment count
    bucket.count += 1;
    this.buckets.set(identifier, bucket);
    
    return bucket.count <= limit;
  }

  /**
   * Get remaining requests for an identifier
   */
  getRemaining(identifier, limit) {
    const bucket = this.buckets.get(identifier);
    if (!bucket) return limit;
    
    const now = Date.now();
    if (now - bucket.window > this.windowMs) {
      return limit;
    }
    
    return Math.max(0, limit - bucket.count);
  }

  /**
   * Reset rate limit for an identifier
   */
  reset(identifier) {
    this.buckets.delete(identifier);
  }

  /**
   * Clean up expired entries
   */
  cleanup() {
    const now = Date.now();
    for (const [identifier, bucket] of this.buckets.entries()) {
      if (now - bucket.window > this.windowMs) {
        this.buckets.delete(identifier);
      }
    }
  }

  /**
   * Get current bucket count (for monitoring)
   */
  getBucketCount() {
    return this.buckets.size;
  }
}

// Singleton instance
const rateLimiter = new RateLimiter();

/**
 * Express middleware for rate limiting
 */
export function rateLimitMiddleware(options = {}) {
  const {
    limit = CONFIG.CHAT_RATE_LIMIT,
    windowMs = CONFIG.RATE_LIMIT_WINDOW_MS,
    message = 'Rate limit exceeded. Please try again later.',
    identifier = (req) => {
      // Get IP address, handling proxy headers
      return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip || 'unknown';
    },
  } = options;

  return (req, res, next) => {
    const id = typeof identifier === 'function' ? identifier(req) : identifier;
    
    if (!rateLimiter.check(id, limit)) {
      const remaining = rateLimiter.getRemaining(id, limit);
      
      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', limit);
      res.setHeader('X-RateLimit-Remaining', remaining);
      res.setHeader('X-RateLimit-Reset', new Date(Date.now() + windowMs).toISOString());
      
      return next(new RateLimitError(message));
    }
    
    // Set rate limit headers
    const remaining = rateLimiter.getRemaining(id, limit);
    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', new Date(Date.now() + windowMs).toISOString());
    
    next();
  };
}

export { rateLimiter };

