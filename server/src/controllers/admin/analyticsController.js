import Conversation from "../../models/conversation.model.js";
import BotResponse from "../../models/botResponse.model.js";

/**
 * Helper function to convert range string to date filter
 */
const getRangeDates = (range) => {
  const now = new Date();
  let startDate, endDate;

  switch (range) {
    case "today":
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
      break;

    case "week":
      startDate = new Date(now.setDate(now.getDate() - 7));
      endDate = new Date();
      break;

    case "month":
      startDate = new Date(now.setDate(now.getDate() - 30));
      endDate = new Date();
      break;

    case "year":
      startDate = new Date(now.setFullYear(now.getFullYear() - 1));
      endDate = new Date();
      break;

    default:
      // Default to last 7 days
      startDate = new Date(now.setDate(now.getDate() - 7));
      endDate = new Date();
  }

  return { startDate, endDate };
};

/**
 * @desc    Get dashboard overview statistics
 * @route   GET /api/admin/analytics/overview
 * @access  Private (Admin)
 */

export const getDashboardOverview = async (req, res) => {
  try {
    // ✅ CHANGED: Accept 'range' parameter from frontend
    const { startDate: reqStartDate, endDate: reqEndDate, range } = req.query;

    let startDate, endDate;

    // ✅ NEW: Use range if provided, otherwise use explicit dates
    if (range) {
      const dates = getRangeDates(range);
      startDate = dates.startDate;
      endDate = dates.endDate;
    } else if (reqStartDate && reqEndDate) {
      startDate = new Date(reqStartDate);
      endDate = new Date(reqEndDate);
    } else {
      // Default to last 7 days
      const dates = getRangeDates("week");
      startDate = dates.startDate;
      endDate = dates.endDate;
    }

    const dateFilter = {
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    // Get total conversations
    const totalConversations = await Conversation.countDocuments(dateFilter);

    // Get active conversations (last 24 hours)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activeConversations = await Conversation.countDocuments({
      ...dateFilter,
      "stats.lastActivityAt": { $gte: yesterday },
    });

    // Get total messages
    const messageStats = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalMessages: { $sum: "$stats.messageCount" },
          totalUserMessages: { $sum: "$stats.userMessageCount" },
          totalBotMessages: { $sum: "$stats.botMessageCount" },
        },
      },
    ]);

    // Get conversations by role
    const conversationsByRole = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$userRole",
          count: { $sum: 1 },
        },
      },
    ]);

    // Get total bot responses
    const totalResponses = await BotResponse.countDocuments({ isActive: true });

    // Calculate average conversation duration
    const avgDuration = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          avgDuration: { $avg: "$stats.duration" },
        },
      },
    ]);

    // ✅ CHANGED: Return data in format frontend expects
    const stats = {
      totalConversations,
      activeConversations,
      totalMessages: messageStats[0]?.totalMessages || 0,
      totalUserMessages: messageStats[0]?.totalUserMessages || 0,
      totalBotMessages: messageStats[0]?.totalBotMessages || 0,
      totalResponses,
      avgResponseTime: Math.round(avgDuration[0]?.avgDuration || 0), // ✅ Match frontend
      avgConversationDuration: Math.round(avgDuration[0]?.avgDuration || 0),
      conversationsByRole: conversationsByRole.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
    };

    res.json({
      success: true,
      data: stats, // ✅ Send directly, not nested in { stats }
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard overview",
    });
  }
};

/**
 * @desc    Get conversation statistics by date range
 * @route   GET /api/admin/analytics/conversations
 * @access  Private (Admin)
 */

export const getConversationStats = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "day" } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      };
    }

    // Group format based on groupBy parameter
    let groupFormat;
    switch (groupBy) {
      case "hour":
        groupFormat = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
          hour: { $hour: "$createdAt" },
        };
        break;
      case "day":
        groupFormat = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
        };
        break;
      case "month":
        groupFormat = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        };
        break;
      default:
        groupFormat = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
        };
    }

    const stats = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: groupFormat,
          conversations: { $sum: 1 },
          totalMessages: { $sum: "$stats.messageCount" },
          avgDuration: { $avg: "$stats.duration" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    ]);

    res.json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    console.error("Conversation stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversation statistics",
    });
  }
};

/**
 * @desc    Get most asked questions (from user messages)
 * @route   GET /api/admin/analytics/popular-questions
 * @access  Private (Admin)
 */

export const getPopularQuestions = async (req, res) => {
  try {
    // ✅ ADDED: Accept range parameter
    const limit = parseInt(req.query.limit) || 10;
    const { range, startDate: reqStartDate, endDate: reqEndDate } = req.query;

    let startDate, endDate;

    if (range) {
      const dates = getRangeDates(range);
      startDate = dates.startDate;
      endDate = dates.endDate;
    } else if (reqStartDate && reqEndDate) {
      startDate = new Date(reqStartDate);
      endDate = new Date(reqEndDate);
    }

    // ✅ ADDED: Filter by date range
    const dateFilter =
      startDate && endDate
        ? {
            createdAt: {
              $gte: startDate,
              $lte: endDate,
            },
          }
        : {};

    // Get all conversations with user messages
    const conversations = await Conversation.find({
      ...dateFilter,
      "messages.sender": "user",
    }).select("messages");

    // Extract and count user messages
    const questionCounts = {};
    conversations.forEach((conv) => {
      conv.messages
        .filter((msg) => msg.sender === "user")
        .forEach((msg) => {
          const question = msg.text.toLowerCase().trim();
          questionCounts[question] = (questionCounts[question] || 0) + 1;
        });
    });

    // Sort by count and get top questions
    const popularQuestions = Object.entries(questionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([question, count]) => ({
        question,
        count,
        intent: question, // ✅ Added for frontend compatibility
      }));

    res.json({
      success: true,
      data: popularQuestions, // ✅ Direct array, not nested
    });
  } catch (error) {
    console.error("Popular questions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch popular questions",
    });
  }
};

/**
 * @desc    Get recent conversations
 * @route   GET /api/admin/analytics/recent-conversations
 * @access  Private (Admin)
 */

export const getRecentConversations = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const { userRole } = req.query;

    let query = {};
    if (userRole) {
      query.userRole = userRole;
    }

    const conversations = await Conversation.find(query)
      .sort({ updatedAt: -1 })
      .limit(limit)
      .select("sessionId userRole messages stats createdAt updatedAt");

    // Format conversations
    const formattedConversations = conversations.map((conv) => ({
      id: conv._id,
      sessionId: conv.sessionId,
      userRole: conv.userRole,
      messageCount: conv.stats.messageCount,
      duration: conv.stats.duration,
      lastMessage:
        conv.messages.length > 0
          ? conv.messages[conv.messages.length - 1].text
          : "",
      lastMessageTime:
        conv.messages.length > 0
          ? conv.messages[conv.messages.length - 1].timestamp
          : null,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      isActive: conv.isActive,
    }));

    res.json({
      success: true,
      data: { conversations: formattedConversations },
    });
  } catch (error) {
    console.error("Recent conversations error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch recent conversations",
    });
  }
};

/**
 * @desc    Get single conversation details
 * @route   GET /api/admin/analytics/conversations/:id
 * @access  Private (Admin)
 */

export const getConversationDetails = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    res.json({
      success: true,
      data: { conversation },
    });
  } catch (error) {
    console.error("Conversation details error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversation details",
    });
  }
};

/**
 * @desc    Get response performance metrics
 * @route   GET /api/admin/analytics/response-performance
 * @access  Private (Admin)
 */

export const getResponsePerformance = async (req, res) => {
  try {
    const responses = await BotResponse.find({ isActive: true }).select(
      "intentName displayName metadata"
    );

    const performance = responses.map((resp) => ({
      intentName: resp.intentName,
      displayName: resp.displayName,
      usageCount: resp.metadata?.usageCount || 0,
      lastUsed: resp.metadata?.lastUsed || null,
      averageConfidence: resp.metadata?.averageConfidence || 0,
    }));

    // Sort by usage count
    performance.sort((a, b) => b.usageCount - a.usageCount);

    res.json({
      success: true,
      data: { performance },
    });
  } catch (error) {
    console.error("Response performance error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch response performance",
    });
  }
};

/**
 * @desc    Get user role distribution
 * @route   GET /api/admin/analytics/role-distribution
 * @access  Private (Admin)
 */

export const getRoleDistribution = async (req, res) => {
  try {
    const distribution = await Conversation.aggregate([
      {
        $group: {
          _id: "$userRole",
          count: { $sum: 1 },
          avgMessages: { $avg: "$stats.messageCount" },
          avgDuration: { $avg: "$stats.duration" },
        },
      },
      {
        $project: {
          role: "$_id",
          count: 1,
          avgMessages: { $round: ["$avgMessages", 2] },
          avgDuration: { $round: ["$avgDuration", 2] },
          _id: 0,
        },
      },
    ]);

    res.json({
      success: true,
      data: { distribution },
    });
  } catch (error) {
    console.error("Role distribution error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch role distribution",
    });
  }
};

/**
 * @desc    Get conversation trends over time
 * @route   GET /api/admin/analytics/trends
 * @access  Private (Admin)
 */
export const getConversationTrends = async (req, res) => {
  try {
    const { range } = req.query;
    const { startDate, endDate } = getRangeDates(range || 'week');

    const dateFilter = {
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    // Group by day
    const trends = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          count: { $sum: 1 },
          messages: { $sum: "$stats.messageCount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
      {
        $project: {
          _id: 0,
          date: {
            $concat: [
              { $toString: "$_id.month" },
              "/",
              { $toString: "$_id.day" },
            ],
          },
          count: 1,
          messages: 1,
        },
      },
    ]);

    res.json({
      success: true,
      data: trends,
    });
  } catch (error) {
    console.error("Conversation trends error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversation trends",
    });
  }
};



/**
 * @desc    Get user engagement metrics
 * @route   GET /api/admin/analytics/engagement
 * @access  Private (Admin)
 */
export const getUserEngagement = async (req, res) => {
  try {
    const { range } = req.query;
    const { startDate, endDate } = getRangeDates(range || 'week');

    const dateFilter = {
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    // Get unique users (by sessionId)
    const uniqueSessions = await Conversation.distinct("sessionId", dateFilter);
    const totalUsers = uniqueSessions.length;

    // Get active users (with activity in last 24h)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activeUsers = await Conversation.countDocuments({
      "stats.lastActivityAt": { $gte: yesterday },
    });

    // Calculate average session duration
    const avgSession = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          avgSessionDuration: { $avg: "$stats.duration" },
        },
      },
    ]);

    // Calculate return rate (users with multiple conversations)
    const repeatUsers = await Conversation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$sessionId",
          count: { $sum: 1 },
        },
      },
      {
        $match: {
          count: { $gt: 1 },
        },
      },
      {
        $count: "repeatUsers",
      },
    ]);

    const returnRate = totalUsers > 0 
      ? Math.round(((repeatUsers[0]?.repeatUsers || 0) / totalUsers) * 100)
      : 0;

    const engagement = {
      totalUsers,
      activeUsers,
      avgSessionDuration: Math.round(avgSession[0]?.avgSessionDuration || 0),
      returnRate,
    };

    res.json({
      success: true,
      data: engagement,
    });
  } catch (error) {
    console.error("User engagement error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user engagement",
    });
  }
};

