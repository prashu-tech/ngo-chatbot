// src/middlewares/rateLimiter.middleware.js
import rateLimit from 'express-rate-limit';

/**
 * RATE LIMITER MIDDLEWARE
 * Protects API from abuse and DDoS attacks
 * 
 * Best Practices:
 * - Different limits for different endpoints
 * - Store rate limit info in Redis for production (future)
 * - Return helpful error messages
 */

/**
 * General API rate limiter
 * Applies to all API routes
 */
export const apiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 10 minutes'
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: false, // Count all requests
  skipFailedRequests: false
});

/**
 * Chat message rate limiter
 * Stricter limit for chat messages to prevent spam
 */
export const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 messages per minute
  message: {
    success: false,
    message: 'Too many messages sent. Please slow down and try again in a minute'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Custom key generator based on sessionId + IP
  // keyGenerator: (req) => {
  //   const sessionId = req.body?.sessionId || 'unknown';
  //   return `${req.ip}-${sessionId}`;
  // }
});

/**
 * Conversation initialization rate limiter
 * Prevent abuse of conversation creation
 */
export const initLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // Limit each IP to 10 conversation initializations per 5 minutes
  message: {
    success: false,
    message: 'Too many conversation attempts. Please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Stats/Analytics rate limiter
 * Prevent excessive analytics queries
 */
export const statsLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 50, // Limit each IP to 50 stats requests per 10 minutes
  message: {
    success: false,
    message: 'Too many statistics requests. Please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Strict limiter for sensitive operations
 * Can be used for admin operations in the future
 */
export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Only 5 requests per hour
  message: {
    success: false,
    message: 'Request limit exceeded. Please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});
