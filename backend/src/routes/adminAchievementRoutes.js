const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const {
  getAllAchievements,
  createAchievement,
  updateAchievement,
  updateAchievementStatus,
} = require("../controllers/adminAchievementController");

router.use(adminAuthMiddleware);
router.use(authorizeAdminRoles("super_admin"));

router.get("/", getAllAchievements);
router.post("/", createAchievement);
router.put("/:achievementId", updateAchievement);
router.patch("/:achievementId/status", updateAchievementStatus);

module.exports = router;