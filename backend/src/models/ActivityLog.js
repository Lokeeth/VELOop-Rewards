const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    activityType: {
      type: String,
      enum: [
        "reward_credit",
        "xp_credit",
        "referral_reward",
        "withdrawal_request",
        "withdrawal_completed",
        "profile_updated",
        "achievement_unlocked",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },

    assetType: {
      type: String,
      enum: ["VEs", "SVEs", "Gems", "Tokens", "XP"],
      default: null,
    },

    amount: {
      type: Number,
      default: null,
      min: 0,
    },

    referenceId: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "completed", "failed"],
      default: "completed",
    },
  },
  {
    timestamps: true,
  }
);

activityLogSchema.index({ user: 1, createdAt: -1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

module.exports = ActivityLog;