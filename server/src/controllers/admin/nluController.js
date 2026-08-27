import NluIntent from "../../models/nluIntent.model.js";
import { validationResult } from "express-validator";



// Helper Functions
function cleanIntentName(value = "") {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, "_");
}

function cleanExamples(examples) {
  if (Array.isArray(examples)) {
    return examples
      .map((ex) => String(ex || "").trim())
      .filter((ex) => ex.length > 0);
  }
  
  if (typeof examples === "string") {
    return examples
      .split("\n")
      .map((ex) => ex.trim())
      .filter((ex) => ex.length > 0);
  }
  
  return [];
}


/**
 * @desc    Create new NLU intent with training examples
 * @route   POST /api/admin/nlu/intents
 * @access  Private (Admin with canTrainBot permission)
 */

export const createIntent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    let { intentName, description, examples } = req.body;

    intentName = cleanIntentName(intentName);
    examples = cleanExamples(examples);

    if (!intentName) {
      return res.status(400).json({
        success: false,
        message: "Intent name is required",
      });
    }

    if (!/^[a-z0-9_]+$/.test(intentName)) {
      return res.status(400).json({
        success: false,
        message: "Intent name must use only lowercase letters, numbers, and underscores",
      });
    }

    if (examples.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one training example is required",
      });
    }

    const existing = await NluIntent.findOne({ intentName });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Intent with this name already exists",
      });
    }

    const intent = await NluIntent.create({
      intentName,
      description: description?.trim() || "",
      examples,
      createdBy: req.admin._id,
      updatedBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: "NLU intent created successfully",
      data: { intent },
    });
  } catch (error) {
    console.error("Create NLU intent error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create NLU intent",
    });
  }
}


/**
 * @desc    Get all NLU intents
 * @route   GET /api/admin/nlu/intents
 * @access  Private (Admin)
 */

export const getIntents = async (req, res) => {
  try {
    const { search, isActive } = req.query;
    const filter = {};

    if (search) {
      filter.intentName = { $regex: search.trim(), $options: "i" };
    }

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const intents = await NluIntent.find(filter)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .sort({ intentName: 1 });

    res.json({
      success: true,
      count: intents.length,
      data: { intents },
    });
  } catch (error) {
    console.error("Get NLU intents error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch NLU intents",
    });
  }
}


/**
 * @desc    Get single NLU intent by ID
 * @route   GET /api/admin/nlu/intents/:id
 * @access  Private (Admin)
 */

export const getIntentById = async (req, res) => {
  try {
    const intent = await NluIntent.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email");

    if (!intent) {
      return res.status(404).json({
        success: false,
        message: "Intent not found",
      });
    }

    res.json({
      success: true,
      data: { intent },
    });
  } catch (error) {
    console.error("Get intent by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch intent",
    });
  }
}


/**
 * @desc    Update NLU intent
 * @route   PUT /api/admin/nlu/intents/:id
 * @access  Private (Admin with canTrainBot permission)
 */

export const updateIntent = async (req, res) => {
  try {
    let { intentName, description, examples } = req.body;

    const intent = await NluIntent.findById(req.params.id);

    if (!intent) {
      return res.status(404).json({
        success: false,
        message: "Intent not found",
      });
    }

    if (intentName !== undefined) {
      intentName = cleanIntentName(intentName);

      if (!intentName) {
        return res.status(400).json({
          success: false,
          message: "Intent name is required",
        });
      }

      if (!/^[a-z0-9_]+$/.test(intentName)) {
        return res.status(400).json({
          success: false,
          message: "Intent name must use only lowercase letters, numbers, and underscores",
        });
      }

      if (intentName !== intent.intentName) {
        const existing = await NluIntent.findOne({ intentName });
        if (existing) {
          return res.status(400).json({
            success: false,
            message: "Intent with this name already exists",
          });
        }
      }

      intent.intentName = intentName;
    }

    if (description !== undefined) {
      intent.description = description?.trim() || "";
    }

    if (examples !== undefined) {
      const cleanedExamples = cleanExamples(examples);

      if (cleanedExamples.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one training example is required",
        });
      }

      intent.examples = cleanedExamples;
    }

    intent.updatedBy = req.admin._id;

    await intent.save();

    res.json({
      success: true,
      message: "Intent updated successfully",
      data: { intent },
    });
  } catch (error) {
    console.error("Update intent error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update intent",
    });
  }
}


/**
 * @desc    Deactivate NLU intent
 * @route   PATCH /api/admin/nlu/intents/:id/deactivate
 * @access  Private (Admin with canTrainBot permission)
 */

export const deactivateIntent = async (req, res) => {
  try {
    const intent = await NluIntent.findById(req.params.id);

    if (!intent) {
      return res.status(404).json({
        success: false,
        message: "Intent not found",
      });
    }

    intent.isActive = false;
    intent.updatedBy = req.admin._id;
    await intent.save();

    res.json({
      success: true,
      message: "Intent deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate intent error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to deactivate intent",
    });
  }
}

/**
 * @desc    Reactivate NLU intent
 * @route   PATCH /api/admin/nlu/intents/:id/reactivate
 * @access  Private (Admin with canTrainBot permission)
 */


export const reactivateIntent = async (req, res) => {
  try {
    const intent = await NluIntent.findById(req.params.id);

    if (!intent) {
      return res.status(404).json({
        success: false,
        message: "Intent not found",
      });
    }

    intent.isActive = true;
    intent.updatedBy = req.admin._id;
    await intent.save();

    res.json({
      success: true,
      message: "Intent reactivated successfully",
    });
  } catch (error) {
    console.error("Reactivate intent error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reactivate intent",
    });
  }
};


/**
 * @desc    Delete NLU intent
 * @route   DELETE /api/admin/nlu/intents/:id
 * @access  Private (Admin with canTrainBot permission)
 */

export const deleteIntent = async (req, res) => {
  try {
    const intent = await NluIntent.findByIdAndDelete(req.params.id);

    if (!intent) {
      return res.status(404).json({
        success: false,
        message: "Intent not found",
      });
    }

    res.json({
      success: true,
      message: "Intent deleted successfully",
    });
  } catch (error) {
    console.error("Delete intent error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete intent",
    });
  }
};