
const mongoose = require("mongoose");
const Referral = require("../models/Referral");
const User = require("../models/User");
const AdminAuditLog = require("../models/AdminAuditLog");

// GET /api/admin/referrals
const getAllReferrals = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100
    );

    const { status, search } = req.query;
    const filter = {};

    if (status) {
      if (!["pending", "successful", "rejected"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid referral status."
        });
      }

      filter.status = status;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingUsers = await User.find({
        $or: [
          { fullName: searchRegex },
          { email: searchRegex },
          { userId: searchRegex }
        ]
      }).select("_id");

      const matchingUserIds = matchingUsers.map(user => user._id);

      filter.$or = [
        { referralCodeUsed: searchRegex },
        { referrer: { $in: matchingUserIds } },
        { referredUser: { $in: matchingUserIds } }
      ];
    }

    const [referrals, total] = await Promise.all([
      Referral.find(filter)
        .populate("referrer", "fullName email userId referralCode")
        .populate("referredUser", "fullName email userId")
        .populate("rewardTransaction", "amount assetType status transactionType")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Referral.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      referrals,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Get admin referrals error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch referral records."
    });
  }
};


// PATCH /api/admin/referrals/:referralId/status
const updateReferralStatus = async (req, res) => {
  const { referralId } = req.params;
  const { status, reason } = req.body;

  if (!mongoose.Types.ObjectId.isValid(referralId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid referral ID."
    });
  }

  if (!["successful", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be successful or rejected."
    });
  }

  if (!reason || !reason.trim()) {
    return res.status(400).json({
      success: false,
      message: "A reason is required for this status change."
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedReferral;

    await session.withTransaction(async () => {
      const referral = await Referral.findById(referralId).session(session);

      if (!referral) {
        const error = new Error("Referral record not found.");
        error.statusCode = 404;
        throw error;
      }

      if (referral.status !== "pending") {
        const error = new Error(
          "Only pending referrals can be updated."
        );
        error.statusCode = 409;
        throw error;
      }

      const previousStatus = referral.status;

      referral.status = status;
      referral.qualifiedAt =
        status === "successful" ? new Date() : null;

      await referral.save({ session });

      await AdminAuditLog.create(
        [
          {
            admin: req.admin.id,
            action: "REFERRAL_STATUS_UPDATED",
            affectedRecord: referral._id.toString(),
            affectedModel: "Referral",
            reason: reason.trim(),
            changeSummary:
              `Referral status changed from ${previousStatus} to ${status}.`,
            ipAddress: req.ip
          }
        ],
        { session }
      );

      updatedReferral = referral;
    });

    return res.status(200).json({
      success: true,
      message: "Referral status updated successfully.",
      referral: updatedReferral
    });
  } catch (error) {
    console.error("Update referral status error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode
          ? error.message
          : "Unable to update referral status."
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getAllReferrals,
  updateReferralStatus
};
