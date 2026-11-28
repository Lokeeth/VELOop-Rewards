
const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const {
  getAllReferrals,
  updateReferralStatus
} = require("../controllers/adminReferralController");

// All routes require admin authentication
router.use(adminAuthMiddleware);

// View and search referrals
router.get(
  "/",
  authorizeAdminRoles("admin", "super_admin"),
  getAllReferrals
);

// Update a pending referral
router.patch(
  "/:referralId/status",
  authorizeAdminRoles("admin", "super_admin"),
  updateReferralStatus
);

module.exports = router;
