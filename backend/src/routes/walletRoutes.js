
const express = require("express");
const router = express.Router();

const { getMyWallet } = require("../controllers/walletController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/me", authMiddleware, getMyWallet);

module.exports = router;
