
const express = require("express");

const {
  loginAdmin,
  logoutAdmin
} = require("../controllers/adminAuthController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

const rateLimit = require("express-rate-limit");

const router = express.Router();

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes."
  }
});

// Public admin login
router.post("/login", adminLoginLimiter, loginAdmin);

// Protected admin logout
router.post("/logout", adminAuthMiddleware, logoutAdmin);

module.exports = router;
