import express from "express";
import { body, param } from "express-validator";
import { createAdmin, updateAdminInfo } from "../../controllers/admin/adminController.js";
import { authenticateAdmin } from "../../middlewares/adminAuth.js";
import { updateAdminPermissions } from "../../controllers/admin/adminController.js";
import { listAdmins } from "../../controllers/admin/adminController.js";
import { deactivateAdmin } from "../../controllers/admin/adminController.js";
import { reactivateAdmin } from "../../controllers/admin/adminController.js";

const router = express.Router();

// All routes require a valid admin JWT
router.use(authenticateAdmin);

/**
 * @route   POST /api/admin/admins
 * @desc    Create a new admin (super admin only)
 */
router.post(
  "/admins",
  [
    // ✅ CHANGED: Make name optional since we accept firstName/lastName too
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name cannot be empty"),

    // ✅ ADDED: Accept firstName/lastName
    body("firstName")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("First name cannot be empty"),

    body("lastName")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Last name cannot be empty"),

    body("email").isEmail().withMessage("Valid email is required"),

    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),

    body("role")
      .optional()
      .isIn(["admin", "super-admin"])
      .withMessage("Role must be admin or super-admin"),

    body("permissions")
      .optional()
      .isObject()
      .withMessage("Permissions must be an object"),
  ],
  createAdmin
);

// PATCH: Update permissions or role
router.patch(
  "/admins/:id/permissions",
  [
    param("id").isMongoId().withMessage("Invalid admin ID"),
    body("permissions").optional().isObject(),
    body("role").optional().isIn(["admin", "super-admin"]),
  ],
  updateAdminPermissions
);

// ✅ NEW: Update admin basic info (name, email, etc.)
router.put(
  "/admins/:id",
  [
    param("id").isMongoId().withMessage("Invalid admin ID"),
    body("firstName").optional().trim().notEmpty(),
    body("lastName").optional().trim().notEmpty(),
    body("isActive").optional().isBoolean()
  ],
  updateAdminInfo
);


router.get("/admins", listAdmins);

// PATCH: Deactivate admin
router.patch("/admins/:id/deactivate", deactivateAdmin);
router.patch("/admins/:id/reactivate", reactivateAdmin);

export default router;
