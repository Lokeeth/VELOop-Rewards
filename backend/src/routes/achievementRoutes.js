
const express = require("express");
const router = express.Router();

const { getMyAchievements } = require("../controllers/achievementController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/me", authMiddleware, getMyAchievements);

module.exports = router;
