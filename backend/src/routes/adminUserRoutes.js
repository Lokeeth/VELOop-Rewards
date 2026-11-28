
const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const {
  getAllUsers,
  updateUserStatus
} = require("../controllers/adminUserController");

const {
  getUserDetails
} = require("../controllers/adminUserDetailsController");

// All routes require admin authentication
router.use(adminAuthMiddleware);

// Get all users
router.get(
  "/",
  authorizeAdminRoles("admin", "super_admin"),
  getAllUsers
);

// Get individual user details
router.get(
  "/:userId/details",
  authorizeAdminRoles("admin", "super_admin"),
  getUserDetails
);

// Update user account status
router.patch(
  "/:userId/status",
  authorizeAdminRoles("admin", "super_admin"),
  updateUserStatus
);

module.exports = router;
