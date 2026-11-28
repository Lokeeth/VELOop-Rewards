
const express = require("express");

const {
  getMyLevelProgress
} = require("../controllers/levelController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/progress", authMiddleware, getMyLevelProgress);

module.exports = router;
