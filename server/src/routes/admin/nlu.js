import express from "express";
import { body, query, param } from "express-validator";
import {
  createIntent,
  getIntents,
  getIntentById,
  updateIntent,
  deactivateIntent,
  reactivateIntent,
  deleteIntent,
} from "../../controllers/admin/nluController.js";
import {
  authenticateAdmin,
  checkPermission,
} from "../../middlewares/adminAuth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateAdmin);

/**
 * @route   POST /api/admin/nlu/intents
 * @desc    Create new NLU intent
 */
router.post(
  "/intents",
  [
    body("intentName")
      .trim()
      .notEmpty()
      .withMessage("Intent name is required"),
    body("description").optional().isString(),
    body("examples")
      .optional()
      .isArray()
      .withMessage("Examples must be an array"),
  ],
  checkPermission("canTrainBot"),
  createIntent
);

/**
 * @route   GET /api/admin/nlu/intents
 * @desc    Get all NLU intents
 */
router.get(
  "/intents",
  [query("isActive").optional().isBoolean().toBoolean()],
  getIntents
);

/**
 * @route   GET /api/admin/nlu/intents/:id
 * @desc    Get single NLU intent
 */
router.get(
  "/intents/:id",
  [param("id").isMongoId().withMessage("Invalid intent ID")],
  getIntentById
);

/**
 * @route   PUT /api/admin/nlu/intents/:id
 * @desc    Update NLU intent
 */
router.put(
  "/intents/:id",
  [
    param("id").isMongoId().withMessage("Invalid intent ID"),
    body("intentName").optional().trim().notEmpty(),
    body("description").optional().isString(),
    body("examples").optional().isArray(),
  ],
  checkPermission("canTrainBot"),
  updateIntent
);

/**
 * @route   PATCH /api/admin/nlu/intents/:id/deactivate
 * @desc    Deactivate NLU intent
 */
router.patch(
  "/intents/:id/deactivate",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  deactivateIntent
);

/**
 * @route   PATCH /api/admin/nlu/intents/:id/reactivate
 * @desc    Reactivate NLU intent
 */
router.patch(
  "/intents/:id/reactivate",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  reactivateIntent
);

/**
 * @route   DELETE /api/admin/nlu/intents/:id
 * @desc    Delete NLU intent
 */
router.delete(
  "/intents/:id",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  deleteIntent
);

export default router;
