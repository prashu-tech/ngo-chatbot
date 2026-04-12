import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import database from './config/database.js';
import apiRoutes from './routes/index.js'
import { requestLogger } from './middlewares/logger.middleware.js';
import { apiLimiter } from './middlewares/rateLimiter.middleware.js';
import { PORT, ALLOWED_ORIGINS, NODE_ENV} from '../src/constants/index.js'
import adminAuthRoutes from './routes/admin/auth.js';
import adminResponseRoutes from '../../server/src/routes/admin/responses.js'
import adminAnalyticsRoutes from '../src/routes/admin/analytics.js';
import adminTrainingRoutes from '../src/routes/admin/training.js';
import adminAdminRoutes from "../src/routes/admin/admin.js";
import adminImageRoutes from "../src/routes/admin/image.js";
import adminNluRoutes from "../src/routes/admin/nlu.js";
import adminStoryRoutes from "../src/routes/admin/story.js";
import adminRuleRoutes from "../src/routes/admin/rule.js";




// Load environment variables FIRST
dotenv.config();

// Create Express application
const app = express();

// ============================================
// SECURITY MIDDLEWARE (Apply first)
// ============================================

// Helmet - Set security HTTP headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  },
  crossOriginEmbedderPolicy: false // Allow embedding for chatbot widget
}));




// CORS - Allow frontend requests
app.use(cors({
  origin: ALLOWED_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

console.log(ALLOWED_ORIGINS);

// ============================================
// LOGGING MIDDLEWARE
// ============================================

// HTTP request logger (Morgan)
app.use(requestLogger);



// ============================================
// BODY PARSING MIDDLEWARE
// ============================================

// Parse JSON requests
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging (only in development)
if (NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}

// ============================================
// ROUTES
// ============================================

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VSM Chatbot Backend Server',
    version: '1.0.0',
    status: 'Running',
    api: '/api',
    timestamp: new Date().toISOString()
  });
});

// Mount API routes with /api prefix
app.use('/api', apiRoutes);


// Server health check (separate from API health)
app.get('/health', (req, res) => {
  const dbConnected = database.isConnected();
  
  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    message: dbConnected ? 'Server is healthy' : 'Database disconnected',
    server: {
      uptime: process.uptime(),
      environment: NODE_ENV,
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
      }
    },
    database: database.getStats()
  });
});


// Admin routes
app.use('/api/admin/auth', adminAuthRoutes)
app.use('/api/admin/responses', adminResponseRoutes);
app.use('/api/admin/analytics', adminAnalyticsRoutes);
app.use('/api/admin/training', adminTrainingRoutes);
app.use('/api/admin', adminAdminRoutes);
app.use('/api/admin', adminImageRoutes);
app.use("/api/admin/nlu", adminNluRoutes);
app.use("/api/admin", adminStoryRoutes);
app.use("/api/admin", adminRuleRoutes);


// ============================================
// ERROR HANDLING
// ============================================

app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: {
      root: '/',
      api: '/api',
      health: '/health'
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(NODE_ENV === 'development' && { stack: err.stack })
  });
});


// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(NODE_ENV === 'development' && { stack: err.stack })
  });
});


// ============================================
// START SERVER
// ============================================

const startServer = async () => {
  try {
    // Connect to database FIRST
    await database.connect();
    
    // Then start server
    app.listen(PORT, () => {
      console.log('\n╔════════════════════════════════════════╗');
      console.log('║   VSM Chatbot Backend Started         ║');
      console.log('╚════════════════════════════════════════╝');
      console.log(`🚀 Server:      http://localhost:${PORT}`);
      console.log(`📡 API:         http://localhost:${PORT}/api`);
      console.log(`❤️  Health:      http://localhost:${PORT}/health`);
      console.log(`📝 Environment: ${NODE_ENV}`);
      console.log(`🔒 Security:    Helmet enabled`);
      console.log(`⏱️  Rate Limit:  Enabled`);
      console.log(`📊 Logging:     Morgan enabled`);
      console.log(`⏰ Started:     ${new Date().toLocaleString()}`);
      console.log('═══════════════════════════════════════════\n');
    });
    
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the application
startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  // Close server & exit process
  process.exit(1);
});