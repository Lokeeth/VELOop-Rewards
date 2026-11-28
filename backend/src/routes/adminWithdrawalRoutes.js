
const express = require("express");

const {
  getAllWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  completeWithdrawal
} = require("../controllers/adminWithdrawalController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const router = express.Router();

// All routes require authenticated admin access
router.use(adminAuthMiddleware);
router.use(authorizeAdminRoles("admin", "super_admin"));

// View all withdrawal requests
router.get("/", getAllWithdrawals);

// Approve a withdrawal
router.patch("/:withdrawalId/approve", approveWithdrawal);

// Reject a withdrawal
router.patch("/:withdrawalId/reject", rejectWithdrawal);

// Mark an approved withdrawal as completed
router.patch("/:withdrawalId/complete", completeWithdrawal);

module.exports = router;
