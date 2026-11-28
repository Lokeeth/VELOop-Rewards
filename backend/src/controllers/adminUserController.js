
const mongoose = require("mongoose");
const User = require("../models/User");
const AdminAuditLog = require("../models/AdminAuditLog");

// Get all users with search, status filter and pagination
const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 10, 1),
      100
    );
    const skip = (page - 1) * limit;

    const { search, status } = req.query;
    const filter = {};

    if (
      status &&
      ["active", "inactive", "suspended"].includes(status)
    ) {
      filter.accountStatus = status;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { userId: searchRegex }
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        limit
      }
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users."
    });
  }
};


// Update user account status with audit transaction
const updateUserStatus = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { userId } = req.params;
    const { status, reason } = req.body;

    const allowedStatuses = [
      "active",
      "inactive",
      "suspended"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status."
      });
    }

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A reason is required for this status change."
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required."
      });
    }

    // Support MongoDB _id and VELOop userId
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(userId);

    const userFilter = isMongoId
      ? { _id: userId }
      : { userId };

    let outcome = null;

    await session.withTransaction(async () => {
      const user = await User.findOne(userFilter).session(session);

      if (!user) {
        outcome = {
          statusCode: 404,
          body: {
            success: false,
            message: "User not found."
          }
        };
        return;
      }

      const previousStatus = user.accountStatus;

      if (previousStatus === status) {
        outcome = {
          statusCode: 400,
          body: {
            success: false,
            message: "User already has this account status."
          }
        };
        return;
      }

      user.accountStatus = status;
      await user.save({ session });

      // Create audit log in the same transaction
      await AdminAuditLog.create(
        [
          {
            admin: req.admin.id,
            action: "USER_STATUS_UPDATED",
            affectedRecord: user._id.toString(),
            affectedModel: "User",
            reason: reason.trim(),
            changeSummary: `Account status changed from ${previousStatus} to ${status}`,
            ipAddress: req.ip
          }
        ],
        { session }
      );

      outcome = {
        statusCode: 200,
        body: {
          success: true,
          message: "User account status updated successfully.",
          user: {
            id: user._id,
            userId: user.userId,
            fullName: user.fullName,
            accountStatus: user.accountStatus
          }
        }
      };
    });

    return res.status(outcome.statusCode).json(outcome.body);

  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user account status."
    });
  } finally {
    await session.endSession();
  }
};


module.exports = {
  getAllUsers,
  updateUserStatus
};
