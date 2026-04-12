/**
 * Chat Service
 * All chat-related API calls
 */

import { apiClient } from "./api.js"; 

class ChatService {
  /**
   * Send message to backend
   */
  async sendMessage(sessionId, message, userRole) {
    try {
      const response = await apiClient.post('/api/chat/message', {
        sessionId,
        message,
        userRole,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to send message');
    }
  }

  /**
   * Initialize chat session
   */
  async initSession(sessionId, userRole) {
    try {
      const response = await apiClient.post('/api/chat/init', {
        sessionId,
        userRole,
      });
      return response.data;
    } catch (error) {
      throw new Error('Failed to initialize session');
    }
  }

  /**
   * Get chat history
   */
  async getHistory(sessionId) {
    try {
      const response = await apiClient.get(`/api/chat/history/${sessionId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch history');
    }
  }
}

export default new ChatService();
