import Admin from "../../models/admin.model.js";
import { validationResult } from "express-validator";

/**
 * @desc    Super Admin: Create new admin user
 * @route   POST /api/admin/admins
 * @access  Private (Super Admin/canManageAdmins only)
 */

export const createAdmin = async (req, res) => {
  try {
    // Permission check
    if (
      !req.admin ||
      (req.admin.role !== "super-admin" &&
        !req.admin.permissions?.canManageAdmins)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only super admins can create admins.",
      });
    }

    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    // ✅ CHANGED: Accept both firstName/lastName AND name
    const {
      firstName,
      lastName,
      name,
      email,
      password,
      role = "admin",
      permissions = {},
    } = req.body;

    // ✅ CHANGED: Combine firstName + lastName if provided, otherwise use name
    const fullName = firstName && lastName 
      ? `${firstName} ${lastName}` 
      : name;

    if (!fullName) {
      return res.status(400).json({
        success: false,
        message: "Name or firstName/lastName is required",
      });
    }

    // Check if email already exists
    if (await Admin.findOne({ email })) {
      return res.status(400).json({
        success: false,
        message: "That email is already used by another admin.",
      });
    }

    // ✅ CHANGED: Store both combined name and separate first/last names
    const newAdmin = await Admin.create({
      name: fullName,
      firstName: firstName || fullName.split(' ')[0],
      lastName: lastName || fullName.split(' ').slice(1).join(' '),
      email,
      password,
      role,
      permissions,
    });

    res.status(201).json({
      success: true,
      message: "Admin created successfully.",
      data: newAdmin, // ✅ Return full admin object
    });
  } catch (error) {
    console.error("Create admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create admin",
    });
  }
};



/**
 * @desc    Update admin basic info (name, isActive)
 * @route   PUT /api/admin/admins/:id
 * @access  Private (Super Admin/canManageAdmins only)
 */
export const updateAdminInfo = async (req, res) => {
  try {
    // Permission check
    if (
      !req.admin ||
      (req.admin.role !== "super-admin" &&
        !req.admin.permissions?.canManageAdmins)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only super admins can update admin info.",
      });
    }

    const { id } = req.params;
    const { firstName, lastName, isActive } = req.body;

    // Prevent self-modification
    if (req.admin._id.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot edit your own basic info here. Use profile route.",
      });
    }

    const updateFields = {};
    
    if (firstName !== undefined) {
      updateFields.firstName = firstName;
    }
    
    if (lastName !== undefined) {
      updateFields.lastName = lastName;
    }
    
    // Combine name if both provided
    if (firstName && lastName) {
      updateFields.name = `${firstName} ${lastName}`;
    }
    
    if (isActive !== undefined) {
      updateFields.isActive = isActive;
    }

    const updated = await Admin.findByIdAndUpdate(
      id,
      updateFields,
      { new: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    res.json({
      success: true,
      message: "Admin updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update admin info error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update admin info",
    });
  }
};



/**
 * @desc    Update permissions (or role) for an admin
 * @route   PATCH /api/admin/admins/:id/permissions
 * @access  Private (Super Admin/canManageAdmins only)
 */

export const updateAdminPermissions = async (req, res) => {
  try {
    // Only super admin or someone with canManageAdmins permission
    if (
      !req.admin ||
      (req.admin.role !== "super-admin" &&
        !req.admin.permissions?.canManageAdmins)
    ) {
      return res.status(403).json({
        success: false,
        message: "only super admins can update permission.",
      });
    }

    const { id } = req.params;
    const { permissions, role } = req.body;

    if (!permissions && !role) {
      return res.status(400).json({
        success: false,
        message: "Must provide permissions or role to update.",
      });
    }

    // Dissallow self-downgrade (super admin cannot downgrade their own permissions/role to avoid lockout)
    if (req.admin._id.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot edit your own permissions",
      });
    }

    const updateFields = {};
    if (permissions) updateFields.permissions = permissions;
    if (role) updateFields.role = role;

    const updated = await Admin.findByIdAndUpdate(id, updateFields, {
      new: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    res.json({
      success: true,
      message: "Permission updated successfully.",
      data: {
        id: updated._id,
        name: updated.name,
        role: updated.role,
        permissions: updated.permissions,
      },
    });
  } catch (error) {
    console.error("Update admin permissions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update admin permissions",
    });
  }
};

/**
 * @desc    List all admin users
 * @route   GET /api/admin/admins
 * @access  Private (Super Admin/canManageAdmins only)
 */

export const listAdmins = async (req, res) => {
  try {
    // Permission check
    if (
      !req.admin ||
      (req.admin.role !== "super-admin" &&
        !req.admin.permissions?.canManageAdmins)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only super admins can view admins.",
      });
    }

    // Optional filters
    const { role, isActive, page = 1, pageSize = 20 } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(pageSize);
    const admins = await Admin.find(filter)
      .select("-password") // Never return hashed passwords
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(pageSize));

    const total = await Admin.countDocuments(filter);

    res.json({
      success: true,
      count: admins.length,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      data: admins,
    });
  } catch (error) {
    console.error("List admins error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch admins",
    });
  }
};

/**
 * @desc    Deactivate (soft-delete) an admin user
 * @route   PATCH /api/admin/admins/:id/deactivate
 * @access  Private (Super Admin/canManageAdmins only)
 */

export const deactivateAdmin = async (req, res) => {
  try {
    // Super admin/canManageAdmins only
    if (
      !req.admin ||
      (req.admin.role !== "super-admin" &&
        !req.admin.permissions?.canManageAdmins)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only super admins can deactivate admins.",
      });
    }

    // Prevent deactivation of self or sole remaining super admin
    if (req.admin._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const admin = await Admin.findById(req.params.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found.",
      });
    }

    // Optionally: Prevent deactivating the very last super admin
    if (admin.role === "super-admin") {
      const superAdminCount = await Admin.countDocuments({
        role: "super-admin",
        isActive: true,
      });
      if (superAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: "Cannot deactivate the last active super admin.",
        });
      }
    }

    admin.isActive = false;
    await admin.save();

    res.json({
      success: true,
      message: "Admin deactivated successfully.",
    });
  } catch (error) {
    console.error("Deactivate admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to deactivate admin",
    });
  }
};



/**
 * @desc    Reactivate a previously deactivated admin user
 * @route   PATCH /api/admin/admins/:id/reactivate
 * @access  Private (Super Admin/canManageAdmins only)
 */
export const reactivateAdmin = async (req, res) => {
  try {
    // Permission check
    if (
      !req.admin ||
      (req.admin.role !== "super-admin" && !req.admin.permissions?.canManageAdmins)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only super admins can reactivate admins."
      });
    }

    const admin = await Admin.findById(req.params.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found."
      });
    }

    if (admin.isActive) {
      return res.status(400).json({
        success: false,
        message: "Admin is already active."
      });
    }

    admin.isActive = true;
    await admin.save();

    res.json({
      success: true,
      message: "Admin reactivated successfully.",
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Reactivate admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reactivate admin"
    });
  }
};

