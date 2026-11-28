
const express = require("express");

const { adjustUserWallet } = require("../controllers/adminWalletController");
const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const authorizeAdminRoles = require("../middleware/authorizeAdminRoles");

const router = express.Router();

router.use(adminAuthMiddleware);
router.use(authorizeAdminRoles("super_admin"));

router.post("/adjust", adjustUserWallet);

module.exports = router;
