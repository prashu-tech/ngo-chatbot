// src/validators/chat.validator.js
import Joi from 'joi';

/**
 * CHAT VALIDATORS
 * Define validation schemas for all chat-related requests
 * 
 * Best Practices:
 * - Define schemas separately from routes
 * - Reusable validation rules
 * - Clear error messages
 * - Strict validation in production
 */

/**
 * Schema for initializing conversation
 * POST /api/chat/init
 */
export const initConversationSchema = Joi.object({
  sessionId: Joi.string()
    .min(5)
    .max(100)
    .required()
    .messages({
      'string.base': 'Session ID must be a string',
      'string.empty': 'Session ID cannot be empty',
      'string.min': 'Session ID must be at least 5 characters',
      'string.max': 'Session ID cannot exceed 100 characters',
      'any.required': 'Session ID is required'
    }),

  userRole: Joi.string()
    .valid('student', 'donor', 'mentor', 'general')
    .required()
    .messages({
      'string.base': 'User role must be a string',
      'any.only': 'User role must be one of: student, donor, mentor, general',
      'any.required': 'User role is required'
    })
});

/**
 * Schema for sending message
 * POST /api/chat/message
 */
export const sendMessageSchema = Joi.object({
  sessionId: Joi.string()
    .min(5)
    .max(100)
    .required()
    .messages({
      'string.base': 'Session ID must be a string',
      'string.empty': 'Session ID cannot be empty',
      'string.min': 'Session ID must be at least 5 characters',
      'string.max': 'Session ID cannot exceed 100 characters',
      'any.required': 'Session ID is required'
    }),

  message: Joi.string()
    .min(1)
    .max(2000)
    .trim()
    .required()
    .messages({
      'string.base': 'Message must be a string',
      'string.empty': 'Message cannot be empty',
      'string.min': 'Message must be at least 1 character',
      'string.max': 'Message cannot exceed 2000 characters',
      'any.required': 'Message is required'
    }),

  userRole: Joi.string()
    .valid('student', 'donor', 'mentor', 'general')
    .optional()
    .messages({
      'string.base': 'User role must be a string',
      'any.only': 'User role must be one of: student, donor, mentor, general'
    })
});

/**
 * Schema for ending conversation
 * POST /api/chat/end
 */
export const endConversationSchema = Joi.object({
  sessionId: Joi.string()
    .min(5)
    .max(100)
    .required()
    .messages({
      'string.base': 'Session ID must be a string',
      'string.empty': 'Session ID cannot be empty',
      'string.min': 'Session ID must be at least 5 characters',
      'string.max': 'Session ID cannot exceed 100 characters',
      'any.required': 'Session ID is required'
    })
});

/**
 * Schema for getting history (params validation)
 * GET /api/chat/history/:sessionId
 */
export const getHistorySchema = Joi.object({
  sessionId: Joi.string()
    .min(5)
    .max(100)
    .required()
    .messages({
      'string.base': 'Session ID must be a string',
      'string.empty': 'Session ID cannot be empty',
      'string.min': 'Session ID must be at least 5 characters',
      'string.max': 'Session ID cannot exceed 100 characters',
      'any.required': 'Session ID is required'
    })
});

/**
 * Schema for getting active conversations (query validation)
 * GET /api/chat/active?role=student
 */
export const getActiveConversationsSchema = Joi.object({
  role: Joi.string()
    .valid('student', 'donor', 'mentor', 'general')
    .optional()
    .messages({
      'string.base': 'Role must be a string',
      'any.only': 'Role must be one of: student, donor, mentor, general'
    })
});

/**
 * Schema for getting statistics (query validation)
 * GET /api/chat/stats?startDate=2024-01-01&endDate=2024-12-31&role=student
 */
export const getStatsSchema = Joi.object({
  startDate: Joi.date()
    .iso()
    .optional()
    .messages({
      'date.base': 'Start date must be a valid date',
      'date.format': 'Start date must be in ISO format (YYYY-MM-DD)'
    }),

  endDate: Joi.date()
    .iso()
    .min(Joi.ref('startDate'))
    .optional()
    .messages({
      'date.base': 'End date must be a valid date',
      'date.format': 'End date must be in ISO format (YYYY-MM-DD)',
      'date.min': 'End date must be after start date'
    }),

  role: Joi.string()
    .valid('student', 'donor', 'mentor', 'general')
    .optional()
    .messages({
      'string.base': 'Role must be a string',
      'any.only': 'Role must be one of: student, donor, mentor, general'
    })
});
