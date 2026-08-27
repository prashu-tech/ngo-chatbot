// src/config/database.js
import 'dotenv/config';
import mongoose from 'mongoose';
import { DB_NAME, DB_MIN_POOL_SIZE, DB_MAX_POOL_SIZE, IS_PRODUCTION } from '../constants/index.js';

class Database {
  constructor() {
    this.connection = null;
  }

  /**
   * Connect to MongoDB with production-ready configuration
   * - Connection pooling for performance
   * - Auto-reconnection on failure
   * - Proper error handling
   * - Connection state monitoring
   */
  async connect() {
    // If already connected, return existing connection
    if (this.connection) {
      console.log('📊 Using existing database connection');
      return this.connection;
    }

    try {
      // Validate MongoDB URI exists
      if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not defined in environment variables');
      }

      // Connection options for production-ready setup
      const options = {
        dbName: DB_NAME,
        
        // Connection Pool Configuration
        minPoolSize: DB_MIN_POOL_SIZE,  // Minimum connections maintained
        maxPoolSize: DB_MAX_POOL_SIZE,  // Maximum connections allowed
        
        // Timeout Settings
        serverSelectionTimeoutMS: 5000,  // Time to wait for server selection
        socketTimeoutMS: 45000,          // Time to wait for socket operations
        
        // Automatic reconnection
        retryWrites: true,               // Retry write operations
        retryReads: true,                // Retry read operations
        
        // Modern connection settings
        // useNewUrlParser: true,
        // useUnifiedTopology: true,
      };

      // Establish connection
      console.log('🔄 Connecting to MongoDB...');
      this.connection = await mongoose.connect(process.env.MONGODB_URI, options);

      // Success logging
      console.log('\n✅ MongoDB Connected Successfully!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`📍 Host: ${this.connection.connection.host}`);
      console.log(`🗃️  Database: ${this.connection.connection.name}`);
      console.log(`🔌 Connection State: ${this.getConnectionState()}`);
      console.log(`🏊 Pool Size: ${DB_MIN_POOL_SIZE}-${DB_MAX_POOL_SIZE} connections`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      // Setup connection event listeners for monitoring
      this.setupEventListeners();

      return this.connection;

    } catch (error) {
      console.error('\n❌ MongoDB Connection Failed!');
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error(`Error: ${error.message}`);
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      // In production, you might want to send this to monitoring service
      if (IS_PRODUCTION) {
        // TODO: Send error to monitoring service (Sentry, LogRocket, etc.)
      }

      // Exit application if database connection fails
      process.exit(1);
    }
  }

  /**
   * Setup event listeners for connection monitoring
   * Essential for production to track connection health
   */
  setupEventListeners() {
    // Connection successful
    mongoose.connection.on('connected', () => {
      console.log('✅ Mongoose connected to MongoDB');
    });

    // Connection error after initial connection
    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err.message);
      
      // In production, send alert to monitoring
      if (IS_PRODUCTION) {
        // TODO: Alert monitoring service
      }
    });

    // Connection disconnected
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  Mongoose disconnected from MongoDB');
      
      // Mongoose will automatically try to reconnect
      console.log('🔄 Attempting to reconnect...');
    });

    // Connection reconnected
    mongoose.connection.on('reconnected', () => {
      console.log('✅ Mongoose reconnected to MongoDB');
    });

    // Application termination - graceful shutdown
    process.on('SIGINT', async () => {
      await this.disconnect();
      process.exit(0);
    });

    // Uncaught errors
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      // In production, log to monitoring service
    });
  }

  /**
   * Disconnect from MongoDB gracefully
   * Important for clean shutdown in production
   */
  async disconnect() {
    try {
      if (this.connection) {
        await mongoose.connection.close();
        console.log('\n✅ MongoDB connection closed gracefully');
        this.connection = null;
      }
    } catch (error) {
      console.error('❌ Error closing MongoDB connection:', error.message);
      throw error;
    }
  }

  /**
   * Get current connection state as readable string
   */
  getConnectionState() {
    const states = {
      0: 'Disconnected',
      1: 'Connected',
      2: 'Connecting',
      3: 'Disconnecting',
      99: 'Uninitialized'
    };
    
    const state = mongoose.connection.readyState;
    return states[state] || 'Unknown';
  }

  /**
   * Check if database is connected
   */
  isConnected() {
    return mongoose.connection.readyState === 1;
  }

  /**
   * Get connection statistics (for monitoring/debugging)
   */
  getStats() {
    return {
      state: this.getConnectionState(),
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      collections: Object.keys(mongoose.connection.collections).length,
      models: Object.keys(mongoose.connection.models).length
    };
  }
}

// Export single instance (Singleton pattern)
export default new Database();
