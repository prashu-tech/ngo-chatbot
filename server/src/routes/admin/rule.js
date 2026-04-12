import express from "express";
import { body, query, param } from "express-validator";
import {
  createRule,
  getRules,
  getRuleById,
  updateRule,
  deactivateRule,
  reactivateRule,
  deleteRule,
} from "../../controllers/admin/ruleController.js";
import {
  authenticateAdmin,
  checkPermission,
} from "../../middlewares/adminAuth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateAdmin);

/**
 * @route   POST /api/admin/rules
 * @desc    Create new rule
 */
router.post(
  "/rules",
  [
    body("ruleName").trim().notEmpty().withMessage("Rule name is required"),
    body("description").optional().isString(),
    body("steps")
      .isArray({ min: 1 })
      .withMessage("Steps must be an array with at least one step"),
    body("steps.*.type")
      .isIn(["intent", "action"])
      .withMessage("Step type must be either 'intent' or 'action'"),
    body("steps.*.value")
      .trim()
      .notEmpty()
      .withMessage("Step value is required"),
  ],
  checkPermission("canTrainBot"),
  createRule
);

/**
 * @route   GET /api/admin/rules
 * @desc    Get all rules
 */
router.get(
  "/rules",
  [query("isActive").optional().isBoolean().toBoolean()],
  getRules
);

/**
 * @route   GET /api/admin/rules/:id
 * @desc    Get single rule
 */
router.get(
  "/rules/:id",
  [param("id").isMongoId().withMessage("Invalid rule ID")],
  getRuleById
);

/**
 * @route   PUT /api/admin/rules/:id
 * @desc    Update rule
 */
router.put(
  "/rules/:id",
  [
    param("id").isMongoId().withMessage("Invalid rule ID"),
    body("ruleName").optional().trim().notEmpty(),
    body("description").optional().isString(),
    body("steps").optional().isArray({ min: 1 }),
    body("steps.*.type")
      .optional()
      .isIn(["intent", "action"]),
    body("steps.*.value").optional().trim().notEmpty(),
  ],
  checkPermission("canTrainBot"),
  updateRule
);

/**
 * @route   PATCH /api/admin/rules/:id/deactivate
 * @desc    Deactivate rule
 */
router.patch(
  "/rules/:id/deactivate",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  deactivateRule
);

/**
 * @route   PATCH /api/admin/rules/:id/reactivate
 * @desc    Reactivate rule
 */
router.patch(
  "/rules/:id/reactivate",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  reactivateRule
);

/**
 * @route   DELETE /api/admin/rules/:id
 * @desc    Delete rule
 */
router.delete(
  "/rules/:id",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  deleteRule
);

export default router;
