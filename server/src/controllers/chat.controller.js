// src/controllers/chat.controller.js
import Conversation from "../models/conversation.model.js";
import rasaService from "../services/rasa.service.js";

/**
 * CHAT CONTROLLER
 * Handles all chatbot-related operations
 *
 * Best Practices:
 * - Keep controllers thin (minimal logic)
 * - Handle errors gracefully
 * - Return consistent response format
 * - Use async/await for database operations
 */

class ChatController {
  /**
   * Initialize a new conversation
   * Route: POST /api/chat/init
   * Body: { sessionId, userRole }
   */
  async initConversation(req, res) {
    try {
      const { sessionId, userRole } = req.body;

      // Check if conversation already exists
      const existingConversation = await Conversation.findBySession(sessionId);

      if (existingConversation) {
        return res.status(200).json({
          success: true,
          message: "Conversation already exists",
          data: {
            sessionId: existingConversation.sessionId,
            userRole: existingConversation.userRole,
            messageCount: existingConversation.stats.messageCount,
            isActive: existingConversation.isActive,
          },
        });
      }

      // Create new conversation
      const conversation = new Conversation({
        sessionId,
        userRole: userRole.toLowerCase(),
        metadata: {
          ipAddress: req.ip,
          userAgent: req.get("user-agent"),
          referrer: req.get("referer") || req.get("referrer"),
        },
      });

      await conversation.save();

      // Success response
      res.status(201).json({
        success: true,
        message: "Conversation initialized successfully",
        data: {
          sessionId: conversation.sessionId,
          userRole: conversation.userRole,
          createdAt: conversation.createdAt,
        },
      });
    } catch (error) {
      console.error("Error in initConversation:", error);
      res.status(500).json({
        success: false,
        message: "Failed to initialize conversation",
        error: error.message,
      });
    }
  }

  /**
   * Send a message in conversation
   * Route: POST /api/chat/message
   * Body: { sessionId, message, userRole }
   */
  async sendMessage(req, res) {
    try {
      const { sessionId, message, userRole } = req.body;

      // Find conversation
      let conversation = await Conversation.findBySession(sessionId);

      // If conversation doesn't exist, create it
      if (!conversation) {
        conversation = new Conversation({
          sessionId,
          userRole: userRole ? userRole.toLowerCase() : "general",
          metadata: {
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
          },
        });
      }

      // Add user message
      await conversation.addMessage("user", message.trim());

      // Get response from Rasa
      const rasaResponses = await rasaService.sendMessage(
        message.trim(),
        sessionId,
        { userRole: userRole || conversation.userRole }
      );

      // Add bot responses to conversation
      const botResponses = [];
      for (const response of rasaResponses) {
        if (response.text) {
          await conversation.addMessage("bot", response.text, {
            buttons: response.buttons,
            image: response.image,
            custom: response.custom,
          });
          botResponses.push(response.text);
        }
      }

      // Success response
      res.status(200).json({
        success: true,
        message: "Message sent successfully",
        data: {
          userMessage: message.trim(),
          botResponses: botResponses,
          messageCount: conversation.stats.messageCount,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      console.error("Error in sendMessage:", error);
      res.status(500).json({
        success: false,
        message: "Failed to send message",
        error: error.message,
      });
    }
  }

  /**
   * Get conversation history
   * Route: GET /api/chat/history/:sessionId
   */
  async getHistory(req, res) {
    try {
      const { sessionId } = req.params;

      // Find conversation
      const conversation = await Conversation.findBySession(sessionId);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      // Success response
      res.status(200).json({
        success: true,
        message: "Conversation history retrieved",
        data: {
          sessionId: conversation.sessionId,
          userRole: conversation.userRole,
          messages: conversation.messages,
          stats: conversation.stats,
          isActive: conversation.isActive,
          createdAt: conversation.createdAt,
        },
      });
    } catch (error) {
      console.error("Error in getHistory:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve conversation history",
        error: error.message,
      });
    }
  }

  /**
   * End a conversation
   * Route: POST /api/chat/end
   * Body: { sessionId }
   */
  async endConversation(req, res) {
    try {
      const { sessionId } = req.body;

      // Find and end conversation
      const conversation = await Conversation.findBySession(sessionId);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      if (!conversation.isActive) {
        return res.status(400).json({
          success: false,
          message: "Conversation is already ended",
        });
      }

      await conversation.endConversation();

      // Success response
      res.status(200).json({
        success: true,
        message: "Conversation ended successfully",
        data: {
          sessionId: conversation.sessionId,
          duration: conversation.stats.duration,
          messageCount: conversation.stats.messageCount,
        },
      });
    } catch (error) {
      console.error("Error in endConversation:", error);
      res.status(500).json({
        success: false,
        message: "Failed to end conversation",
        error: error.message,
      });
    }
  }

  /**
   * Get all active conversations (for monitoring/admin)
   * Route: GET /api/chat/active
   */
  async getActiveConversations(req, res) {
    try {
      const { role } = req.query;

      let conversations;

      if (role) {
        // Get active conversations for specific role
        conversations = await Conversation.getActiveByRole(role);
      } else {
        // Get all active conversations
        conversations = await Conversation.find({ isActive: true })
          .sort({ updatedAt: -1 })
          .limit(50); // Limit to last 50
      }

      // Success response
      res.status(200).json({
        success: true,
        message: "Active conversations retrieved",
        count: conversations.length,
        data: conversations.map((conv) => conv.getSummary()),
      });
    } catch (error) {
      console.error("Error in getActiveConversations:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve active conversations",
        error: error.message,
      });
    }
  }

  /**
   * Get conversation statistics
   * Route: GET /api/chat/stats
   */
  async getStats(req, res) {
    try {
      const { startDate, endDate, role } = req.query;

      // Default to last 7 days if no dates provided
      const end = endDate ? new Date(endDate) : new Date();
      const start = startDate
        ? new Date(startDate)
        : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      // Build query
      const query = {
        createdAt: {
          $gte: start,
          $lte: end,
        },
      };

      if (role) {
        query.userRole = role;
      }

      // Get statistics
      const totalConversations = await Conversation.countDocuments(query);
      const activeConversations = await Conversation.countDocuments({
        ...query,
        isActive: true,
      });

      // Get role distribution
      const roleDistribution = await Conversation.aggregate([
        { $match: query },
        {
          $group: {
            _id: "$userRole",
            count: { $sum: 1 },
            avgMessages: { $avg: "$stats.messageCount" },
            avgDuration: { $avg: "$stats.duration" },
          },
        },
      ]);

      // Success response
      res.status(200).json({
        success: true,
        message: "Statistics retrieved",
        data: {
          period: {
            start: start.toISOString(),
            end: end.toISOString(),
          },
          totalConversations,
          activeConversations,
          roleDistribution,
        },
      });
    } catch (error) {
      console.error("Error in getStats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve statistics",
        error: error.message,
      });
    }
  }
}
/**
 * HELPER METHOD
 * Generate temporary bot response (will be replaced by Rasa integration)
 */
function generateBotResponse(userRole, message) {
  const responses = {
    student: [
      "Thank you for your interest in VSM! I'm here to help you with admission queries.",
      "I can assist you with course information, admission process, and eligibility criteria.",
      "Would you like to know more about our programs?",
    ],
    donor: [
      "Thank you for your generosity! Your support helps students achieve their dreams.",
      "I can provide information about donation options and tax benefits.",
      "Would you like to know how your donation will make an impact?",
    ],
    mentor: [
      "Welcome! Thank you for your interest in mentoring our students.",
      "I can help you understand the mentor program and responsibilities.",
      "Would you like to know more about the mentoring process?",
    ],
    general: [
      "Welcome to VSM Thane! How can I assist you today?",
      "I'm here to answer your questions about our NGO and programs.",
      "Feel free to ask me anything about VSM!",
    ],
  };

  const roleResponses = responses[userRole] || responses.general;
  return roleResponses[Math.floor(Math.random() * roleResponses.length)];
}

// Export single instance
export default new ChatController();
