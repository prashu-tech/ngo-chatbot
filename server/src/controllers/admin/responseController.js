import BotResponse from "../../models/botResponse.model.js";
import { validationResult } from "express-validator";

function clean(value = "") {
  return String(value || "").trim();
}

function normalizeResponseText(value = "") {
  return String(value || "")
    .replace(/`/g, "") // remove backticks
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join(" "); // join with single space → one line
}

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
      "name email",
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
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    let {
      intentName,
      displayName,
      category,
      trainingPhrases,
      responses, // ← This is the problematic field
    } = req.body;

    // ==================== CRITICAL FIX ====================
    // Convert various possible inputs into proper array of objects
    let formattedResponses = [];

    if (typeof responses === "string" && responses.trim() !== "") {
      formattedResponses = [{ text: normalizeResponseText(responses) }];
    } else if (Array.isArray(responses)) {
      formattedResponses = responses
        .map((r) => {
          if (typeof r === "string") {
            return { text: normalizeResponseText(r) };
          }
          if (r && typeof r === "object" && r.text) {
            return {
              text: normalizeResponseText(r.text),
              ...(r.image ? { image: r.image } : {}),
              ...(r.buttons ? { buttons: r.buttons } : {}),
            };
          }
          return r;
        })
        .filter((r) => r && (r.text || r.image));
    } else if (responses && typeof responses === "object") {
      formattedResponses = [
        {
          text: normalizeResponseText(responses.text || ""),
          ...(responses.image ? { image: responses.image } : {}),
          ...(responses.buttons ? { buttons: responses.buttons } : {}),
        },
      ];
    }

    if (formattedResponses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one response text is required",
      });
    }
    // ====================================================

    // Check if intent already exists
    const existing = await BotResponse.findOne({ intentName });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Response with this intent name already exists",
      });
    }

    const newResponse = await BotResponse.create({
      intentName: clean(intentName),
      displayName: displayName || intentName,
      category: category || "general",
      trainingPhrases: Array.isArray(trainingPhrases) ? trainingPhrases : [],
      responses: formattedResponses, // ← Must be array of objects
      lastModifiedBy: req.admin._id,
      isActive: true,
    });

    await newResponse.populate("lastModifiedBy", "name email");

    res.status(201).json({
      success: true,
      message: "Response created successfully",
      data: { response: newResponse },
    });
  } catch (error) {
    console.error("Create response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create response",
      error: error.message,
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

    const {
      displayName,
      category,
      trainingPhrases,
      responses: responseInput, // renamed for clarity
      isActive,
    } = req.body;

    // Update simple fields
    if (displayName !== undefined) response.displayName = displayName;
    if (category !== undefined) response.category = category;
    if (trainingPhrases !== undefined)
      response.trainingPhrases = trainingPhrases;
    if (isActive !== undefined) response.isActive = isActive;

    // ==================== CRITICAL FIX FOR RESPONSES ====================
    if (responseInput !== undefined) {
      let formattedResponses = [];

      if (typeof responseInput === "string" && responseInput.trim() !== "") {
        formattedResponses = [{ text: responseInput.trim() }];
      } else if (Array.isArray(responseInput)) {
        formattedResponses = responseInput
          .map((item) => {
            if (typeof item === "string") {
              return { text: item.trim() };
            }
            return item; // already object
          })
          .filter((item) => item && (item.text || item.image));
      } else if (responseInput && typeof responseInput === "object") {
        formattedResponses = [responseInput];
      }

      if (formattedResponses.length > 0) {
        response.responses = formattedResponses;
      }
    }
    // =================================================================

    response.lastModifiedBy = req.admin._id;

    await response.save();

    // Populate before sending response
    await response.populate("lastModifiedBy", "name email");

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
      error: error.message,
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
