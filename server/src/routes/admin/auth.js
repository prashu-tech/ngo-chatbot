import express from 'express';
import { body } from 'express-validator';
import { changePassword, getProfile, login, setupFirstAdmin, UpdateProfile } from '../../controllers/admin/authController.js'
import { authenticateAdmin } from '../../middlewares/adminAuth.js';




const router = express.Router();

// ============================================
// PUBLIC ROUTES
// ============================================

/**
 * @route   POST /api/admin/auth/setup
 * @desc    Create first super admin (one-time only)
 */
router.post('/setup', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], setupFirstAdmin);


/**
 * @route   POST /api/admin/auth/login
 * @desc    Admin login
 */
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], login);

// ============================================
// PROTECTED ROUTES (Require authentication)
// ============================================

/**
 * @route   GET /api/admin/auth/me
 * @desc    Get current admin profile
 */
router.get('/me', authenticateAdmin, getProfile);

/**
 * @route   PUT /api/admin/auth/profile
 * @desc    Update admin profile
 */
router.put('/profile', authenticateAdmin, [
  body('name').optional().trim().notEmpty(),
  body('firstName').optional().trim().notEmpty(),  // ✅ Added
  body('lastName').optional().trim().notEmpty(),   // ✅ Added
  body('email').optional().isEmail()
], UpdateProfile);


/**
 * @route   PUT /api/admin/auth/change-password
 * @desc    Change password
 */
router.put('/change-password', authenticateAdmin, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], changePassword);

export default router;