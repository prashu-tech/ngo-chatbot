/**
 * Application Configuration
 * Central place for all app settings
 */

export const CONFIG = {
  API: {
    BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000',
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
  },
  
  CHAT: {
    MAX_MESSAGE_LENGTH: 500,
    TYPING_DELAY: 300,
    SCROLL_BEHAVIOR: 'smooth',
  },
  
  ROLES: [
    { value: 'student', label: '👨‍🎓 Student' },
    { value: 'donor', label: '💰 Donor' },
    { value: 'mentor', label: '👨‍🏫 Mentor' },
    { value: 'general', label: '❓ General' }
  ],
  
  MESSAGES: {
    WELCOME: 'नमस्ते! Welcome to VSM Thane. I\'m here to help you 24/7. How can I assist you today?',
    ERROR: '❌ Sorry, I encountered an error. Please try again.',
    LOADING: 'Thinking...',
  }
};
