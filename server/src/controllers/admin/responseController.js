import BotResponse from "../../models/botResponse.model.js";
import { validationResult } from "express-validator";

/**
 * @desc    Get all bot responses
 * @route   GET /api/admin/responses
 * @access  Private (Admin)
 */

export const getAllResponses = async (req, res) => {
  try {
    const { category, search, isActive } = req.query;

    // Build query
    let query = {};

    if (category) {
      query.category = category;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    if (search) {
      query.$or = [
        { displayName: { $regex: search, $options: "i" } },
        { intentName: { $regex: search, $options: "i" } },
        { trainingPhrases: { $regex: search, $options: "i" } },
      ];
    }

    // ✅ LOG QUERY
    console.log("🔍 Query:", query);

    // Fetch responses
    const responses = await BotResponse.find(query)
      .populate("lastModifiedBy", "name email")
      .sort({ updatedAt: -1 });

    // ✅ LOG RESULTS
    console.log("📊 Found responses:", responses.length);
    if (responses.length > 0) {
      console.log("📦 First response:", {
        _id: responses[0]._id,
        intentName: responses[0].intentName,
        displayName: responses[0].displayName,
        isActive: responses[0].isActive,
      });
    }

    res.json({
      success: true,
      count: responses.length,
      data: { responses },
    });
  } catch (error) {
    console.error("Get responses error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch responses",
    });
  }
};

/**
 * @desc    Get single response by ID
 * @route   GET /api/admin/responses/:id
 * @access  Private (Admin)
 */

export const getResponseById = async (req, res) => {
  try {
    const response = await BotResponse.findById(req.params.id).populate(
      "lastModifiedBy",
      "name email"
    );

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    res.json({
      success: true,
      data: { response },
    });
  } catch (error) {
    console.error("Get response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch response",
    });
  }
};

/**
 * @desc    Create new bot response
 * @route   POST /api/admin/responses
 * @access  Private (Admin with permission)
 */

export const createResponse = async (req, res) => {
  try {
    // validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed", // ✅ Fixed typo
        errors: errors.array(),
      });
    }

    const { intentName, displayName, category, trainingPhrases, responses } =
      req.body;

    // ✅ Check if intent already exists
    const existing = await BotResponse.findOne({ intentName });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Response with this intent name already exists",
      });
    }

    // create response
    const newResponse = await BotResponse.create({
      intentName,
      displayName,
      category,
      trainingPhrases,
      responses,
      lastModifiedBy: req.admin._id,
      isActive: true,
    });

    // ✅ Populate lastModifiedBy before sending
    await newResponse.populate("lastModifiedBy", "name email");

    res.status(201).json({
      success: true,
      message: "Response created successfully",
      data: { response: newResponse }, // ✅ FIXED: Changed from "responses" to "response"
    });
  } catch (error) {
    console.error("Create response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create response",
    });
  }
};

/**
 * @desc    Update bot response
 * @route   PUT /api/admin/responses/:id
 * @access  Private (Admin with permission)
 */

export const updateResponse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const response = await BotResponse.findById(req.params.id);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    // Update fields
    const {
      displayName,
      category,
      trainingPhrases,
      responses: responseTexts,
      isActive,
    } = req.body;

    if (displayName) response.displayName = displayName;
    if (category) response.category = category;
    if (trainingPhrases) response.trainingPhrases = trainingPhrases;
    if (responseTexts) response.responses = responseTexts;
    if (isActive !== undefined) response.isActive = isActive;

    response.lastModifiedBy = req.admin._id;
    await response.save();

    res.json({
      success: true,
      message: "Response updated successfully",
      data: { response },
    });
  } catch (error) {
    console.error("Update response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update response",
    });
  }
};

/**
 * @desc    Delete bot response
 * @route   DELETE /api/admin/responses/:id
 * @access  Private (Admin with permission)
 */

export const deleteResponse = async (req, res) => {
  try {
    const response = await BotResponse.findById(req.params.id);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    await response.deleteOne();

    res.json({
      success: true,
      message: "Response deleted successfully",
    });
  } catch (error) {
    console.error("Delete response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete response",
    });
  }
};

/**
 * @desc    Toggle response active status
 * @route   PATCH /api/admin/responses/:id/toggle
 * @access  Private (Admin)
 */

export const toggleResponseStatus = async (req, res) => {
  try {
    const response = await BotResponse.findById(req.params.id);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    response.isActive = !response.isActive;
    response.lastModifiedBy = req.admin._id;
    await response.save();

    res.json({
      success: true,
      message: `Response ${
        response.isActive ? "activated" : "deactivated"
      } successfully`,
      data: { response },
    });
  } catch (error) {
    console.error("Toggle status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update status",
    });
  }
};

/**
 * @desc    Get response categories
 * @route   GET /api/admin/responses/categories
 * @access  Private (Admin)
 */

export const getCategories = async (req, res) => {
  try {
    const categories = await BotResponse.distinct("category");

    res.json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

/**
 * @desc    Bulk import responses
 * @route   POST /api/admin/responses/bulk-import
 * @access  Private (Super Admin only)
 */

export const bulkImportResponses = async (req, res) => {
  try {
    const { responses } = req.body;

    if (!Array.isArray(responses) || responses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "responses array is required",
      });
    }

    const importedResponses = [];
    const errors = [];

    for (const responseData of responses) {
      try {
        // check if already exists
        const existing = await BotResponse.findOne({
          intentName: responseData.intentName,
        });

        if (existing) {
          errors.push({
            intent: responseData.intentName,
            error: "Already exists",
          });
          continue;
        }

        const newResponse = await BotResponse.create({
          ...responseData,
          lastModifiedBy: req.admin._id,
        });

        importedResponses.push(newResponse);
      } catch (error) {
        errors.push({
          intent: responseData.intentName,
          error: error.message,
        });
      }
    }

    res.json({
      success: true,
      message: `Imported ${importedResponses.length} responses`,
      data: {
        imported: importedResponses.length,
        failed: errors.length,
        errors,
      },
    });
  } catch (error) {
    console.error("Bulk import error:", error);
    res.status(500).json({
      success: false,
      message: "Bulk import failed",
    });
  }
};
