import express from "express";
import {
  syncResponsesToDomain,
  startTraining,
  getTrainingStatus,
  getTrainingHistory,
  getLatestTraining,
  listModels,
  validateRasaInstallation,
  syncNluToFile,
  syncAllTrainingData,
  syncStoriesToFile,
  syncRulesToFile

} from "../../controllers/admin/trainingController.js";
import {
  authenticateAdmin,
  checkPermission,
} from "../../middlewares/adminAuth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateAdmin);

/**
 * @route   GET /api/admin/training/validate
 * @desc    Validate Rasa installation
 */
router.get("/validate", validateRasaInstallation);

/**
 * @route   POST /api/admin/training/sync
 * @desc    Sync DB responses to domain.yml
 * @access  Requires canTrainBot permission
 */
router.post("/sync", checkPermission("canTrainBot"), syncResponsesToDomain);

/**
 * @route   POST /api/admin/training/start
 * @desc    Start Rasa training
 * @access  Requires canTrainBot permission
 */
router.post("/start", checkPermission("canTrainBot"), startTraining);

/**
 * @route   GET /api/admin/training/status/:id
 * @desc    Get training status by ID
 */
router.get("/status/:id", getTrainingStatus);

/**
 * @route   GET /api/admin/training/history
 * @desc    Get training history
 * @query   limit, status
 */
router.get("/history", getTrainingHistory);

/**
 * @route   GET /api/admin/training/latest
 * @desc    Get latest training session
 */
router.get("/latest", getLatestTraining);

/**
 * @route   GET /api/admin/training/models
 * @desc    List all available trained models
 */
router.get("/models", listModels);


/**
 * @route   POST /api/admin/training/sync-nlu
 * @desc    Sync NLU intents from DB to nlu.yml
 * @access  Requires canTrainBot permission
 */
router.post("/sync-nlu", checkPermission("canTrainBot"), syncNluToFile);


/**
 * @route   POST /api/admin/training/sync-all
 * @desc    Sync all training data (domain + nlu) at once
 * @access  Requires canTrainBot permission
 */
router.post("/sync-all", checkPermission("canTrainBot"), syncAllTrainingData);


/**
 * @route   POST /api/admin/training/sync-stories
 * @desc    Sync stories from DB to stories.yml
 * @access  Requires canTrainBot permission
 */
router.post("/sync-stories", checkPermission("canTrainBot"), syncStoriesToFile);



/**
 * @route   POST /api/admin/training/sync-rules
 * @desc    Sync rules from DB to rules.yml
 * @access  Requires canTrainBot permission
 */
router.post("/sync-rules", checkPermission("canTrainBot"), syncRulesToFile);



export default router;
