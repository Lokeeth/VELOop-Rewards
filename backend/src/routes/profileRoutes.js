
const express = require("express");

const {
    getMyProfile,
    updateMyProfile
} = require("../controllers/profileController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get logged-in user's profile
router.get("/me", authMiddleware, getMyProfile);

// Update logged-in user's profile
router.patch("/me", authMiddleware, updateMyProfile);

module.exports = router;
