
const express = require("express");

const {
  getMyReferralStats
} = require("../controllers/referralController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", authMiddleware, getMyReferralStats);

module.exports = router;
