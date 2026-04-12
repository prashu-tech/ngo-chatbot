import express from 'express';
import { body } from 'express-validator';
import {
  getAllResponses,
  getResponseById,
  createResponse,
  updateResponse,
  deleteResponse,
  toggleResponseStatus,
  getCategories,
  bulkImportResponses
} from '../../controllers/admin/responseController.js';
import { authenticateAdmin, checkPermission, isSuperAdmin } from '../../middlewares/adminAuth.js';


const router = express.Router();


// ============================================
// PROTECTED ROUTES (All require authentication)
// ============================================


// Apply authentication to all routes
router.use(authenticateAdmin);

/**
 * @route   GET /api/admin/responses
 * @desc    Get all responses (with filters)
 * @query   category, search, isActive
 */
router.get('/', getAllResponses);

/**
 * @route   GET /api/admin/responses/categories
 * @desc    Get all unique categories
 */
router.get('/categories', getCategories);

/**
 * @route   GET /api/admin/responses/:id
 * @desc    Get single response by ID
 */
router.get('/:id', getResponseById);

/**
 * @route   POST /api/admin/responses
 * @desc    Create new response
 * @access  Requires canManageResponses permission
 */
router.post('/', checkPermission('canManageResponses'), [
  body('intentName').trim().notEmpty().withMessage('Intent name is required'),
  body('displayName').trim().notEmpty().withMessage('Display name is required'),
  body('category').isIn(['general', 'admission', 'programs', 'contact', 'about']).withMessage('Invalid category'),
  body('trainingPhrases').isArray({ min: 1 }).withMessage('At least one training phrase is required'),
  body('responses').isArray({ min: 1 }).withMessage('At least one response is required')
], createResponse);

/**
 * @route   PUT /api/admin/responses/:id
 * @desc    Update response
 * @access  Requires canManageResponses permission
 */
router.put('/:id', checkPermission('canManageResponses'), [
  body('displayName').optional().trim().notEmpty(),
  body('category').optional().isIn(['general', 'admission', 'programs', 'contact', 'about']),
  body('trainingPhrases').optional().isArray({ min: 1 }),
  body('responses').optional().isArray({ min: 1 })
], updateResponse);

/**
 * @route   DELETE /api/admin/responses/:id
 * @desc    Delete response
 * @access  Requires canManageResponses permission
 */
router.delete('/:id', checkPermission('canManageResponses'), deleteResponse);

/**
 * @route   PATCH /api/admin/responses/:id/toggle
 * @desc    Toggle response active status
 */
router.patch('/:id/toggle', checkPermission('canManageResponses'), toggleResponseStatus);

/**
 * @route   POST /api/admin/responses/bulk-import
 * @desc    Bulk import responses
 * @access  Super Admin only
 */
router.post('/bulk-import', isSuperAdmin, bulkImportResponses);

export default router;
