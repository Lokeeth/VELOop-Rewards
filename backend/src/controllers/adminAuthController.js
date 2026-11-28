
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const AdminUser = require("../models/AdminUser");
const AdminAuditLog = require("../models/AdminAuditLog");

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required."
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await AdminUser.findOne({
      email: normalizedEmail
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Admin account is inactive."
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
        tokenType: "admin",
        tokenVersion: admin.tokenVersion || 0
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    admin.lastLoginAt = new Date();
    await admin.save();

    await AdminAuditLog.create({
      admin: admin._id,
      action: "ADMIN_LOGIN",
      affectedRecord: admin._id.toString(),
      affectedModel: "AdminUser",
      changeSummary: "Admin logged in successfully.",
      ipAddress: req.ip
    });

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin login failed."
    });
  }
};

// Admin logout
const logoutAdmin = async (req, res) => {
  try {
    const admin = await AdminUser.findByIdAndUpdate(
      req.admin.id,
      { $inc: { tokenVersion: 1 } },
      { returnDocument: "after" }
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found."
      });
    }

    await AdminAuditLog.create({
      admin: admin._id,
      action: "ADMIN_LOGOUT",
      affectedRecord: admin._id.toString(),
      affectedModel: "AdminUser",
      changeSummary: "Admin logged out successfully.",
      ipAddress: req.ip
    });

    return res.status(200).json({
      success: true,
      message: "Admin logout successful."
    });

  } catch (error) {
    console.error("Admin logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin logout failed."
    });
  }
};

module.exports = {
  loginAdmin,
  logoutAdmin
};
