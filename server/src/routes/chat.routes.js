// src/routes/chat.routes.js
import express from 'express';
import chatController from '../controllers/chat.controller.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validation.middleware.js';
import { chatLimiter, initLimiter, statsLimiter } from '../middlewares/rateLimiter.middleware.js';
import {
  initConversationSchema,
  sendMessageSchema,
  endConversationSchema,
  getHistorySchema,
  getActiveConversationsSchema,
  getStatsSchema
} from '../validators/chat.validator.js';

const router = express.Router();

router.post('/init', initLimiter, validateBody(initConversationSchema),chatController.initConversation);
router.post('/message', chatLimiter, validateBody(sendMessageSchema),chatController.sendMessage);
router.get('/history/:sessionId', validateParams(getHistorySchema), chatController.getHistory);
router.post('/end', validateBody(endConversationSchema), chatController.endConversation);
router.get('/active', statsLimiter, validateQuery(getActiveConversationsSchema), chatController.getActiveConversations);
router.get('/stats', statsLimiter, validateQuery(getStatsSchema), chatController.getStats);

export default router;
