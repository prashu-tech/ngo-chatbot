// src/middlewares/logger.middleware.js
import morgan from 'morgan';
import { NODE_ENV } from '../constants/index.js';

/**
 * LOGGER MIDDLEWARE
 * Logs HTTP requests for monitoring and debugging
 * 
 * Morgan Formats:
 * - 'dev': Colored output for development (concise)
 * - 'combined': Apache combined log format (detailed)
 * - 'common': Apache common log format
 * - 'short': Shorter than default
 * - 'tiny': Minimal output
 */

/**
 * Create custom Morgan token for session ID
 * Helps track requests by session
 */
morgan.token('session-id', (req) => {
  return req.body?.sessionId || req.params?.sessionId || req.query?.sessionId || 'N/A';
});

/**
 * Create custom Morgan token for user role
 * Helps track which role is making requests
 */
morgan.token('user-role', (req) => {
  return req.body?.userRole || 'N/A';
});

/**
 * Custom format for development
 * Shows: method, URL, status, response time, session ID
 */
const devFormat = ':method :url :status :response-time ms - Session: :session-id - Role: :user-role';

/**
 * Custom format for production
 * More detailed, includes timestamp and referrer
 */
const prodFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - Session: :session-id';

/**
 * Logger middleware based on environment
 */
export const requestLogger = NODE_ENV === 'production'
  ? morgan(prodFormat) // Detailed logs for production
  : morgan(devFormat); // Color-coded logs for development

/**
 * Error logger - Only log error requests (4xx and 5xx)
 */
export const errorLogger = morgan(devFormat, {
  skip: (req, res) => res.statusCode < 400 // Only log errors
});

/**
 * Success logger - Only log successful requests (2xx and 3xx)
 */
export const successLogger = morgan(devFormat, {
  skip: (req, res) => res.statusCode >= 400 // Skip errors
});

/**
 * Custom logger that writes to a file (for production)
 * Uncomment and configure for production use with log rotation
 */
/*
import fs from 'fs';
import path from 'path';

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Create write stream for access logs
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, 'access.log'),
  { flags: 'a' } // Append mode
);

export const fileLogger = morgan('combined', { stream: accessLogStream });
*/
