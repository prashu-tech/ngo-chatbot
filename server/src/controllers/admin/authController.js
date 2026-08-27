import Admin from "../../models/admin.model.js";
import { validationResult } from "express-validator";

/**
 * @desc    Admin login
 * @route   POST /api/admin/auth/login
 * @access  Public
 */

export const login = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { email, password } = req.body;

    // Find admin with password
    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Contact super admin.",
      });
    }

    // Compare password
    const isPasswordValid = await admin.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Update last login
    await Admin.updateOne(
      { _id: admin._id },
      { $set: { lastLogin: new Date() } }
    );

    // Generate token
    const token = admin.generateAuthToken();

    // ✅ SAFE: Handle missing name/firstName/lastName
    let name, firstName, lastName;

    if (admin.name) {
      // If name exists, use it
      name = admin.name;
      firstName = admin.firstName || admin.name.split(" ")[0] || "";
      lastName =
        admin.lastName || admin.name.split(" ").slice(1).join(" ") || "";
    } else if (admin.firstName || admin.lastName) {
      // If firstName/lastName exist, use them
      firstName = admin.firstName || "";
      lastName = admin.lastName || "";
      name = `${firstName} ${lastName}`.trim() || "Admin User";
    } else {
      // Fallback to email username
      name = email.split("@")[0];
      firstName = name;
      lastName = "";
    }

    res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        admin: {
          id: admin._id,
          name: name,
          firstName: firstName,
          lastName: lastName,
          email: admin.email,
          role: admin.role,
          permissions: admin.permissions,
          isActive: admin.isActive,
          createdAt: admin.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

/**
 * @desc    Get current admin profile
 * @route   GET /api/admin/auth/me
 * @access  Private (Admin only)
 */

export const getProfile = async (req, res) => {
  try {
    const email = req.admin.email || "";

    let name, firstName, lastName;

    if (req.admin.name && req.admin.name.trim()) {
      name = req.admin.name.trim();
      firstName = req.admin.firstName || name.split(" ")[0] || "";
      lastName = req.admin.lastName || name.split(" ").slice(1).join(" ") || "";
    } else if (req.admin.firstName || req.admin.lastName) {
      firstName = req.admin.firstName || "";
      lastName = req.admin.lastName || "";
      name = `${firstName} ${lastName}`.trim() || (email ? email.split("@")[0] : "Admin User");
    } else {
      name = email ? email.split("@")[0] : "Admin User";
      firstName = name;
      lastName = "";
    }

    res.json({
      success: true,
      data: {
        id: req.admin._id,
        name,
        firstName,
        lastName,
        email: req.admin.email,
        role: req.admin.role,
        permissions: req.admin.permissions,
        isActive: req.admin.isActive,
        lastLogin: req.admin.lastLogin,
        createdAt: req.admin.createdAt,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

/**
 * @desc    Update admin profile
 * @route   PUT /api/admin/auth/profile
 * @access  Private (Admin only)
 */

export const UpdateProfile = async (req, res) => {
  try {
    // ✅ CHANGED: Accept both name AND firstName/lastName
    const { name, firstName, lastName, email } = req.body;

    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    // ✅ CHANGED: Update firstName/lastName if provided
    if (firstName !== undefined) {
      admin.firstName = firstName;
    }

    if (lastName !== undefined) {
      admin.lastName = lastName;
    }

    // ✅ CHANGED: Update combined name if both provided
    if (firstName && lastName) {
      admin.name = `${firstName} ${lastName}`;
    } else if (name) {
      admin.name = name;
      // Split name if firstName/lastName not in model
      admin.firstName = name.split(" ")[0];
      admin.lastName = name.split(" ").slice(1).join(" ");
    }

    if (email !== undefined) {
      // Check if email already exists
      const existingAdmin = await Admin.findOne({
        email,
        _id: { $ne: admin._id },
      });

      if (existingAdmin) {
        return res.status(400).json({
          success: false,
          message: "Email already in use",
        });
      }

      admin.email = email;
    }

    await admin.save();

    // ✅ CHANGED: Return updated admin with all fields
    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: admin._id,
        name: admin.name,
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

/**
 * @desc    Change password
 * @route   PUT /api/admin/auth/change-password
 * @access  Private (Admin only)
 */

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const admin = await Admin.findById(req.admin._id).select("+password");

    // Verify current password
    const isValid = await admin.comparePassword(currentPassword);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // set the new password
    admin.password = newPassword;
    await admin.save();

    res.json({
      success: true,
      message: "Password change successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to change password",
    });
  }
};

/**
 * @desc    Create first admin (only if no admins exist)
 * @route   POST /api/admin/auth/setup
 * @access  Public (one-time only)
 */

export const setupFirstAdmin = async (req, res) => {
  try {
    // check if any admin exists
    const adminCount = await Admin.countDocuments();

    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Admin already exists. this endpoint is disabled",
      });
    }

    const { name, email, password } = req.body;

    // Create super admin
    const admin = await Admin.create({
      name,
      email,
      password,
      role: "super-admin",
      permissions: {
        canManageResponses: true,
        canTrainBot: true,
        canViewAnalytics: true,
        canManageAdmins: true,
      },
    });

    // Generate token
    const token = admin.generateAuthToken();

    res.status(201).json({
      success: true,
      message: "Super admin created successfully",
      data: {
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  } catch (error) {
    console.error("Setup admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create admin",
    });
  }
};
