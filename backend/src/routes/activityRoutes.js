
const express = require("express");
const router = express.Router();

const {
  getMyRecentActivities,
} = require("../controllers/activityController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/me", authMiddleware, getMyRecentActivities);

module.exports = router;
