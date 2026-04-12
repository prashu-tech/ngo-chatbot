// src/constants/index.js

// Database constants
export const DB_NAME = process.env.DB_NAME || "vsmChatbot";

// Server constants
export const PORT = process.env.PORT || 5000;

// Environment
export const NODE_ENV = process.env.NODE_ENV || "development";
export const IS_PRODUCTION = NODE_ENV === "production";
export const IS_DEVELOPMENT = NODE_ENV === "development";

// Connection pool settings
export const DB_MIN_POOL_SIZE = parseInt(process.env.DB_MIN_POOL_SIZE) || 5;
export const DB_MAX_POOL_SIZE = parseInt(process.env.DB_MAX_POOL_SIZE) || 10;

// CORS
export const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ['http://localhost:3000'];


  // Rasa Configuration (NEW)
export const RASA_SERVER_URL = process.env.RASA_SERVER_URL || 'http://localhost:5005';
export const RASA_WEBHOOK_PATH = process.env.RASA_WEBHOOK_PATH || '/webhooks/rest/webhook';
export const RASA_TIMEOUT = parseInt(process.env.RASA_TIMEOUT) || 10000;
