
const jwt = require("jsonwebtoken");
const AdminUser = require("../models/AdminUser");

const adminAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Reject normal user tokens and tokens without a version
    if (
      decoded.tokenType !== "admin" ||
      !decoded.id ||
      typeof decoded.tokenVersion !== "number"
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin access only."
      });
    }

    // Verify that the admin exists, is active, and has the current token version
    const admin = await AdminUser.findById(decoded.id);

    if (
      !admin ||
      !admin.isActive ||
      (admin.tokenVersion || 0) !== decoded.tokenVersion
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin account is inactive or token is invalid."
      });
    }

    req.admin = {
      id: admin._id,
      email: admin.email,
      role: admin.role
    };

    next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired admin token."
      });
    }

    console.error("Admin authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin authentication failed."
    });
  }
};

module.exports = adminAuthMiddleware;
