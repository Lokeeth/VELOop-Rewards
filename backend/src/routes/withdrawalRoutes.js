
const express = require("express");

const {
  createWithdrawalRequest,
  getMyWithdrawalSummary
} = require("../controllers/withdrawalController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Submit a new withdrawal request
router.post("/request", authMiddleware, createWithdrawalRequest);

// Get withdrawal summary
router.get("/summary", authMiddleware, getMyWithdrawalSummary);

module.exports = router;
