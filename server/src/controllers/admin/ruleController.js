import Rule from "../../models/rule.model.js";
import { validationResult } from "express-validator";

/**
 * @desc    Create new rule
 * @route   POST /api/admin/rules
 * @access  Private (Admin with canTrainBot permission)
 */
export const createRule = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { ruleName, description, steps } = req.body;

    // Check if rule already exists
    const existing = await Rule.findOne({ ruleName });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Rule with this name already exists",
      });
    }

    // Validate steps structure
    if (!steps || steps.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Rule must have at least one step",
      });
    }

    const rule = await Rule.create({
      ruleName,
      description,
      steps,
      createdBy: req.admin._id,
      updatedBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: "Rule created successfully",
      data: { rule },
    });
  } catch (error) {
    console.error("Create rule error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create rule",
    });
  }
};

/**
 * @desc    Get all rules
 * @route   GET /api/admin/rules
 * @access  Private (Admin)
 */
export const getRules = async (req, res) => {
  try {
    const { search, isActive } = req.query;
    const filter = {};

    if (search) {
      filter.ruleName = { $regex: search, $options: "i" };
    }
    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const rules = await Rule.find(filter)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .sort({ ruleName: 1 });

    res.json({
      success: true,
      count: rules.length,
      data: { rules },
    });
  } catch (error) {
    console.error("Get rules error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch rules",
    });
  }
};

/**
 * @desc    Get single rule by ID
 * @route   GET /api/admin/rules/:id
 * @access  Private (Admin)
 */
export const getRuleById = async (req, res) => {
  try {
    const rule = await Rule.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email");

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Rule not found",
      });
    }

    res.json({
      success: true,
      data: { rule },
    });
  } catch (error) {
    console.error("Get rule by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch rule",
    });
  }
};

/**
 * @desc    Update rule
 * @route   PUT /api/admin/rules/:id
 * @access  Private (Admin with canTrainBot permission)
 */
export const updateRule = async (req, res) => {
  try {
    const { ruleName, description, steps } = req.body;

    const rule = await Rule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Rule not found",
      });
    }

    // Check if new ruleName conflicts with existing
    if (ruleName && ruleName !== rule.ruleName) {
      const existing = await Rule.findOne({ ruleName });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "Rule with this name already exists",
        });
      }
      rule.ruleName = ruleName;
    }

    if (description !== undefined) rule.description = description;
    if (steps) {
      if (steps.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Rule must have at least one step",
        });
      }
      rule.steps = steps;
    }
    
    rule.updatedBy = req.admin._id;
    await rule.save();

    res.json({
      success: true,
      message: "Rule updated successfully",
      data: { rule },
    });
  } catch (error) {
    console.error("Update rule error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update rule",
    });
  }
};

/**
 * @desc    Deactivate rule
 * @route   PATCH /api/admin/rules/:id/deactivate
 * @access  Private (Admin with canTrainBot permission)
 */
export const deactivateRule = async (req, res) => {
  try {
    const rule = await Rule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Rule not found",
      });
    }

    rule.isActive = false;
    rule.updatedBy = req.admin._id;
    await rule.save();

    res.json({
      success: true,
      message: "Rule deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate rule error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to deactivate rule",
    });
  }
};

/**
 * @desc    Reactivate rule
 * @route   PATCH /api/admin/rules/:id/reactivate
 * @access  Private (Admin with canTrainBot permission)
 */
export const reactivateRule = async (req, res) => {
  try {
    const rule = await Rule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Rule not found",
      });
    }

    rule.isActive = true;
    rule.updatedBy = req.admin._id;
    await rule.save();

    res.json({
      success: true,
      message: "Rule reactivated successfully",
    });
  } catch (error) {
    console.error("Reactivate rule error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reactivate rule",
    });
  }
};

/**
 * @desc    Delete rule
 * @route   DELETE /api/admin/rules/:id
 * @access  Private (Admin with canTrainBot permission)
 */
export const deleteRule = async (req, res) => {
  try {
    const rule = await Rule.findByIdAndDelete(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Rule not found",
      });
    }

    res.json({
      success: true,
      message: "Rule deleted successfully",
    });
  } catch (error) {
    console.error("Delete rule error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete rule",
    });
  }
};
