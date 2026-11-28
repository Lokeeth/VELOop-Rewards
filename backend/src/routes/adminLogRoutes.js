
const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const {
  getAdminAuditLogs,
  getUserActivityLogs,
} = require("../controllers/adminLogController");

// Protect all log endpoints
router.use(adminAuthMiddleware);
router.use(authorizeAdminRoles("admin", "super_admin"));

// Admin audit logs
router.get("/audit", getAdminAuditLogs);

// User activity logs
router.get("/activity", getUserActivityLogs);

module.exports = router;
