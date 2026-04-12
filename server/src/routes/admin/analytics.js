import express from "express";
import {
  getDashboardOverview,
  getConversationStats,
  getPopularQuestions,
  getRecentConversations,
  getConversationDetails,
  getResponsePerformance,
  getRoleDistribution,
  getConversationTrends,
  getUserEngagement,
} from "../../controllers/admin/analyticsController.js";
import {
  authenticateAdmin,
  checkPermission,
} from "../../middlewares/adminAuth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateAdmin);

/**
 * @route   GET /api/admin/analytics/overview
 * @desc    Get dashboard overview statistics
 * @query   startDate, endDate (optional)
 */
router.get("/overview", checkPermission("canViewAnalytics"), getDashboardOverview);

/**
 * @route   GET /api/admin/analytics/conversations
 * @desc    Get conversation statistics by date
 * @query   startDate, endDate, groupBy (hour/day/month)
 */
router.get("/conversations", checkPermission("canViewAnalytics"), getConversationStats);

/**
 * @route   GET /api/admin/analytics/popular-questions
 * @desc    Get most frequently asked questions
 * @query   limit (default: 10)
 */
router.get("/popular-questions", checkPermission("canViewAnalytics"), getPopularQuestions);

/**
 * @route   GET /api/admin/analytics/recent-conversations
 * @desc    Get recent conversations
 * @query   limit, userRole (optional)
 */
router.get("/recent-conversations", checkPermission("canViewAnalytics"), getRecentConversations);

/**
 * @route   GET /api/admin/analytics/conversations/:id
 * @desc    Get single conversation details
 */
router.get("/conversations/:id", checkPermission("canViewAnalytics"), getConversationDetails);

/**
 * @route   GET /api/admin/analytics/response-performance
 * @desc    Get response usage and performance metrics
 */
router.get("/performance", checkPermission("canViewAnalytics"), getResponsePerformance);

/**
 * @route   GET /api/admin/analytics/role-distribution
 * @desc    Get user role distribution statistics
 */
router.get("/role-distribution", checkPermission("canViewAnalytics"), getRoleDistribution);


/**
 * @route   GET /api/admin/analytics/trends
 * @desc    Get conversation trends over time
 */
router.get("/trends", checkPermission("canViewAnalytics"), getConversationTrends);

/**
 * @route   GET /api/admin/analytics/engagement
 * @desc    Get user engagement metrics
 */
router.get("/engagement", checkPermission("canViewAnalytics"), getUserEngagement);


export default router;
