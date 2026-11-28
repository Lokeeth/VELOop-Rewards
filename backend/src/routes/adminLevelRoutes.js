
const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const {
  getAllLevels,
  createLevel,
  updateLevel,
  updateLevelStatus,
} = require("../controllers/adminLevelController");

// All level-management routes require admin authentication.
router.use(adminAuthMiddleware);

// Only super admins can manage level configurations.
router.use(authorizeAdminRoles("super_admin"));

router.get("/", getAllLevels);
router.post("/", createLevel);
router.put("/:levelId", updateLevel);
router.patch("/:levelId/status", updateLevelStatus);

module.exports = router;
