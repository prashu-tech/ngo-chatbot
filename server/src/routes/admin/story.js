import express from "express";
import { body, query, param } from "express-validator";
import {
  createStory,
  getStories,
  getStoryById,
  updateStory,
  deactivateStory,
  reactivateStory,
  deleteStory,
} from "../../controllers/admin/storyController.js";
import {
  authenticateAdmin,
  checkPermission,
} from "../../middlewares/adminAuth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateAdmin);

/**
 * @route   POST /api/admin/stories
 * @desc    Create new story
 */
router.post(
  "/stories",
  [
    body("storyName").trim().notEmpty().withMessage("Story name is required"),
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
  createStory
);

/**
 * @route   GET /api/admin/stories
 * @desc    Get all stories
 */
router.get(
  "/stories",
  [query("isActive").optional().isBoolean().toBoolean()],
  getStories
);

/**
 * @route   GET /api/admin/stories/:id
 * @desc    Get single story
 */
router.get(
  "/stories/:id",
  [param("id").isMongoId().withMessage("Invalid story ID")],
  getStoryById
);

/**
 * @route   PUT /api/admin/stories/:id
 * @desc    Update story
 */
router.put(
  "/stories/:id",
  [
    param("id").isMongoId().withMessage("Invalid story ID"),
    body("storyName").optional().trim().notEmpty(),
    body("description").optional().isString(),
    body("steps").optional().isArray({ min: 1 }),
    body("steps.*.type")
      .optional()
      .isIn(["intent", "action"]),
    body("steps.*.value").optional().trim().notEmpty(),
  ],
  checkPermission("canTrainBot"),
  updateStory
);

/**
 * @route   PATCH /api/admin/stories/:id/deactivate
 * @desc    Deactivate story
 */
router.patch(
  "/stories/:id/deactivate",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  deactivateStory
);

/**
 * @route   PATCH /api/admin/stories/:id/reactivate
 * @desc    Reactivate story
 */
router.patch(
  "/stories/:id/reactivate",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  reactivateStory
);

/**
 * @route   DELETE /api/admin/stories/:id
 * @desc    Delete story
 */
router.delete(
  "/stories/:id",
  [param("id").isMongoId()],
  checkPermission("canTrainBot"),
  deleteStory
);

export default router;
