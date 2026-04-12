/**
 * Formatter Utilities
 * Format dates, messages, etc.
 */

export const formatTime = (date) => {
  return date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export const formatMessage = (text) => {
  // Escape HTML, trim, etc.
  return text.trim();
};

export const generateSessionId = () => {
  return `vsm-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
