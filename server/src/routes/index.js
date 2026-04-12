// src/routes/index.js
import express from 'express';
import chatRoutes from './chat.routes.js';
import rasaService from '../services/rasa.service.js';

/**
 * MAIN ROUTER
 * Central place to register all API routes
 */

const router = express.Router();

/**
 * API Health Check
 * Test if API is working
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is healthy and running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

router.get('/rasa-status', async (req, res) => {
  const isHealthy = await rasaService.checkHealth();
  const serverInfo = await rasaService.getServerInfo();

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy ? 'Rasa is healthy' : 'Rasa is unavailable',
    rasa: {
      available: serverInfo.available,
      url: process.env.RASA_SERVER_URL,
      ...serverInfo
    }
  });
});

/**
 * Mount route modules
 * All routes are prefixed with their base path
 */
router.use('/chat', chatRoutes);

/**
 * Future routes can be added here:
 * router.use('/inquiry', inquiryRoutes);
 * router.use('/analytics', analyticsRoutes);
 * router.use('/admin', adminRoutes);
 */

/**
 * API Welcome Message
 * Root endpoint for the API
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to VSM Chatbot API',
    version: '1.0.0',
    endpoints: {
      chat: '/api/chat',
      health: '/api/health'
    },
    documentation: 'https://github.com/your-repo/api-docs'
  });
});

export default router;
