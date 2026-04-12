// src/services/rasa.service.js
import axios from 'axios';
import { RASA_SERVER_URL, RASA_WEBHOOK_PATH, RASA_TIMEOUT } from '../constants/index.js';

/**
 * RASA SERVICE
 * Handles communication with Rasa chatbot server
 * 
 * Features:
 * - Send messages to Rasa
 * - Handle bot responses
 * - Check Rasa server health
 * - Error handling and fallbacks
 */

class RasaService {
  constructor() {
    // Rasa webhook endpoint
    this.rasaUrl = `${RASA_SERVER_URL}${RASA_WEBHOOK_PATH}`;
    this.timeout = RASA_TIMEOUT;
    
    // Axios instance for Rasa communication
    this.axiosInstance = axios.create({
      baseURL: RASA_SERVER_URL,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log(`📡 Rasa Service initialized: ${this.rasaUrl}`);
  }

  /**
   * Send message to Rasa and get response
   * @param {string} message - User's message
   * @param {string} sessionId - Unique session identifier
   * @param {object} metadata - Additional metadata (userRole, etc.)
   * @returns {Promise<Array>} Array of bot responses
   */
  async sendMessage(message, sessionId, metadata = {}) {
    try {
      // Prepare request payload
      const payload = {
        sender: sessionId,
        message: message,
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString()
        }
      };

      console.log(`📤 Sending to Rasa: "${message}" (Session: ${sessionId})`);

      // Send to Rasa
      const response = await this.axiosInstance.post(RASA_WEBHOOK_PATH, payload);

      // Extract bot responses
      const botResponses = response.data || [];

      console.log(`📥 Rasa response: ${botResponses.length} message(s)`);

      // Format responses
      return botResponses.map(resp => ({
        text: resp.text || resp.message || '',
        buttons: resp.buttons || [],
        image: resp.image || null,
        custom: resp.custom || null
      }));

    } catch (error) {
      console.error('❌ Rasa Service Error:', error.message);
      
      // If Rasa is down or unreachable, return fallback response
      return this.getFallbackResponse(metadata.userRole);
    }
  }

  /**
   * Check if Rasa server is available
   * @returns {Promise<boolean>} True if Rasa is available
   */
  async checkHealth() {
    try {
      const response = await this.axiosInstance.get('/status', {
        timeout: 3000 // Quick timeout for health check
      });

      const isHealthy = response.status === 200;
      console.log(`${isHealthy ? '✅' : '❌'} Rasa Health Check: ${isHealthy ? 'Healthy' : 'Unhealthy'}`);
      
      return isHealthy;

    } catch (error) {
      console.error('❌ Rasa Health Check Failed:', error.message);
      return false;
    }
  }

  /**
   * Get Rasa server information
   * @returns {Promise<object>} Rasa server info
   */
  async getServerInfo() {
    try {
      const response = await this.axiosInstance.get('/version');
      return {
        available: true,
        version: response.data.version || 'unknown',
        minimumCompatibleVersion: response.data.minimum_compatible_version || 'unknown'
      };
    } catch (error) {
      return {
        available: false,
        error: error.message
      };
    }
  }

  /**
   * Fallback responses when Rasa is unavailable
   * @param {string} userRole - User's role
   * @returns {Array} Fallback bot response
   */
  getFallbackResponse(userRole) {
    const fallbackResponses = {
      student: [
        {
          text: "I'm currently having trouble connecting to my knowledge base. Please try again in a moment, or feel free to contact our support team for immediate assistance with admission queries.",
          buttons: [],
          image: null,
          custom: null
        }
      ],
      donor: [
        {
          text: "Thank you for your interest in supporting VSM! I'm experiencing a temporary connection issue. Please try again shortly, or contact us directly for donation information.",
          buttons: [],
          image: null,
          custom: null
        }
      ],
      mentor: [
        {
          text: "Thank you for your interest in mentoring! I'm temporarily unavailable. Please try again in a moment, or reach out to our mentorship coordinator directly.",
          buttons: [],
          image: null,
          custom: null
        }
      ],
      general: [
        {
          text: "I apologize, but I'm having trouble connecting right now. Please try again in a moment. If the issue persists, feel free to contact us through our website.",
          buttons: [],
          image: null,
          custom: null
        }
      ]
    };

    return fallbackResponses[userRole] || fallbackResponses.general;
  }

  /**
   * Train Rasa with new data (for future use)
   * @param {object} trainingData - Training data in Rasa format
   * @returns {Promise<object>} Training status
   */
  async trainModel(trainingData) {
    try {
      const response = await this.axiosInstance.post('/model/train', trainingData, {
        timeout: 300000 // 5 minutes for training
      });

      return {
        success: true,
        message: 'Model training initiated',
        data: response.data
      };

    } catch (error) {
      return {
        success: false,
        message: 'Failed to train model',
        error: error.message
      };
    }
  }
}

// Export singleton instance
export default new RasaService();
