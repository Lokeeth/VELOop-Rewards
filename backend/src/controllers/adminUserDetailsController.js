
const mongoose = require("mongoose");

const User = require("../models/User");
const Wallet = require("../models/Wallet");
const Referral = require("../models/Referral");
const Withdrawal = require("../models/Withdrawal");
const ActivityLog = require("../models/ActivityLog");
const LevelConfiguration = require("../models/LevelConfiguration");

// Get complete user details for admin
const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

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

    const user = await User.findOne(userFilter)
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const [
      wallet,
      referralsMade,
      referredBy,
      withdrawals,
      activities,
      levels
    ] = await Promise.all([
      Wallet.findOne({ user: user._id }).lean(),

      Referral.find({ referrer: user._id })
        .populate("referredUser", "userId fullName email")
        .populate("rewardTransaction")
        .sort({ createdAt: -1 })
        .lean(),

      Referral.findOne({ referredUser: user._id })
        .populate("referrer", "userId fullName email")
        .sort({ createdAt: -1 })
        .lean(),

      Withdrawal.find({ user: user._id })
        .populate("walletTransaction")
        .sort({ createdAt: -1 })
        .lean(),

      ActivityLog.find({ user: user._id })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),

      LevelConfiguration.find({ isActive: true })
        .sort({ requiredXP: 1 })
        .lean()
    ]);

    // Calculate current level from XP
    const currentLevel = levels
      .filter((level) => user.currentXP >= level.requiredXP)
      .pop() || null;

    // Calculate next level
    const nextLevel = currentLevel
      ? levels.find(
          (level) => level.requiredXP > currentLevel.requiredXP
        ) || null
      : levels[0] || null;

    const referralStats = {
      total: referralsMade.length,
      pending: referralsMade.filter(
        (referral) => referral.status === "pending"
      ).length,
      successful: referralsMade.filter(
        (referral) => referral.status === "successful"
      ).length,
      rejected: referralsMade.filter(
        (referral) => referral.status === "rejected"
      ).length
    };

    return res.status(200).json({
      success: true,

      user,

      wallet: wallet || {
        balances: {
          VEs: 0,
          SVEs: 0,
          gems: 0,
          tokens: 0
        },
        reservedBalances: {
          VEs: 0,
          SVEs: 0
        }
      },

      progression: {
        currentXP: user.currentXP,
        currentLevel,
        nextLevel,
        xpToNextLevel: nextLevel
          ? Math.max(nextLevel.requiredXP - user.currentXP, 0)
          : 0
      },

      referrals: {
        stats: referralStats,
        made: referralsMade,
        referredBy
      },

      withdrawals,

      recentActivities: activities
    });

  } catch (error) {
    console.error("Get admin user details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user details."
    });
  }
};

module.exports = {
  getUserDetails
};
