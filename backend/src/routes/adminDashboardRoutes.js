
const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const {
  getAdminDashboardStats
} = require("../controllers/adminDashboardController");

router.get(
  "/stats",
  adminAuthMiddleware,
  authorizeAdminRoles("admin", "super_admin"),
  getAdminDashboardStats
);

module.exports = router;
