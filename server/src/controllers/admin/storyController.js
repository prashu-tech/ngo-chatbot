import Story from "../../models/story.model.js";
import { validationResult } from "express-validator";

/**
 * @desc    Create new story
 * @route   POST /api/admin/stories
 * @access  Private (Admin with canTrainBot permission)
 */

export const createStory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { storyName, description, steps } = req.body;

    let normalizedStoryName = storyName?.trim().toLowerCase();

    // Check if story already exists
    const existing = await Story.findOne({ storyName });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Story with this name already exists",
      });
    }

    // Validate steps structure
    if (!steps || steps.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Story must have at least one step",
      });
    }

    const story = await Story.create({
      storyName,
      description,
      steps,
      createdBy: req.admin._id,
      updatedBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: "Story created successfully",
      data: { story },
    });
  } catch (error) {
    console.error("Create story error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create story",
    });
  }
};

/**
 * @desc    Get all stories
 * @route   GET /api/admin/stories
 * @access  Private (Admin)
 */

export const getStories = async (req, res) => {
  try {
    const { search, isActive } = req.query;
    const filter = {};

    if (search) {
      filter.storyName = { $regex: search, $options: "i" };
    }
    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const stories = await Story.find(filter)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .sort({ storyName: 1 });

    res.json({
      success: true,
      count: stories.length,
      data: { stories },
    });
  } catch (error) {
    console.error("Get stories error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stories",
    });
  }
};

/**
 * @desc    Get single story by ID
 * @route   GET /api/admin/stories/:id
 * @access  Private (Admin)
 */

export const getStoryById = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email");

    if (!story) {
        return res.status(404).json({
            success: false,
            message: "Story not found",
        });
    }

    res.json({
        success: true,
        data: { story },
    });
  } catch (error) {
    console.error("Get story by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch story",
    });
  }
};


/**
 * @desc    Update story
 * @route   PUT /api/admin/stories/:id
 * @access  Private (Admin with canTrainBot permission)
 */

export const updateStory = async (req, res) => {
  try {
    const { storyName, description, steps } = req.body;

    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found",
      });
    }

    // Check if new storyName conflicts with existing
    if (storyName && storyName !== story.storyName) {
      const existing = await Story.findOne({ storyName });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "Story with this name already exists",
        });
      }
      story.storyName = storyName;
    }

    if (description !== undefined) story.description = description;
    if (steps) {
      if (steps.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Story must have at least one step",
        });
      }
      story.steps = steps;
    }
    
    story.updatedBy = req.admin._id;
    await story.save();

    res.json({
      success: true,
      message: "Story updated successfully",
      data: { story },
    });
  } catch (error) {
    console.error("Update story error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update story",
    });
  }
};

/**
 * @desc    Deactivate story
 * @route   PATCH /api/admin/stories/:id/deactivate
 * @access  Private (Admin with canTrainBot permission)
 */
export const deactivateStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found",
      });
    }

    story.isActive = false;
    story.updatedBy = req.admin._id;
    await story.save();

    res.json({
      success: true,
      message: "Story deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate story error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to deactivate story",
    });
  }
};



/**
 * @desc    Reactivate story
 * @route   PATCH /api/admin/stories/:id/reactivate
 * @access  Private (Admin with canTrainBot permission)
 */
export const reactivateStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found",
      });
    }

    story.isActive = true;
    story.updatedBy = req.admin._id;
    await story.save();

    res.json({
      success: true,
      message: "Story reactivated successfully",
    });
  } catch (error) {
    console.error("Reactivate story error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reactivate story",
    });
  }
};



/**
 * @desc    Delete story
 * @route   DELETE /api/admin/stories/:id
 * @access  Private (Admin with canTrainBot permission)
 */
export const deleteStory = async (req, res) => {
  try {
    const story = await Story.findByIdAndDelete(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found",
      });
    }

    res.json({
      success: true,
      message: "Story deleted successfully",
    });
  } catch (error) {
    console.error("Delete story error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete story",
    });
  }
};
