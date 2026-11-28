const mongoose = require("mongoose");

const userAchievementSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    achievement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Achievement",
      required: true,
    },

    progress: {
      type: Number,
      default: 0,
      min: 0,
    },

    isUnlocked: {
      type: Boolean,
      default: false,
    },

    unlockedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// One progress record per user for each achievement.
userAchievementSchema.index(
  { user: 1, achievement: 1 },
  { unique: true }
);

const UserAchievement = mongoose.model(
  "UserAchievement",
  userAchievementSchema
);

module.exports = UserAchievement;