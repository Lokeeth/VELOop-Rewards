
const Achievement = require("../models/Achievement");
const UserAchievement = require("../models/UserAchievement");
const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");
const Referral = require("../models/Referral");
const LevelConfiguration = require("../models/LevelConfiguration");

const getMyAchievements = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get the user's XP
    const user = await User.findById(userId).select("currentXP");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const currentXP = user.currentXP || 0;

    // Get all active achievements
    const achievements = await Achievement.find({
      isActive: true,
    }).sort({ createdAt: 1 });

    // Fetch activity, referral and level data
    const [
      completedActivities,
      successfulReferrals,
      levels,
    ] = await Promise.all([
      ActivityLog.countDocuments({
        user: userId,
        status: "completed",
        activityType: {
          $in: [
            "reward_credit",
            "xp_credit",
            "referral_reward",
            "withdrawal_completed",
            "profile_updated",
            "achievement_unlocked",
          ],
        },
      }),

      Referral.countDocuments({
        referrer: userId,
        status: "successful",
      }),

      LevelConfiguration.find({
        isActive: true,
      }).sort({ requiredXP: 1 }),
    ]);

    // Calculate current level using the same
    // threshold logic as the Level Progress API
    let currentLevel = levels.length > 0 ? levels[0] : null;

    for (const level of levels) {
      if (currentXP >= level.requiredXP) {
        currentLevel = level;
      } else {
        break;
      }
    }

    const currentLevelNumber = currentLevel
      ? currentLevel.levelNumber
      : 0;

    // Calculate progress for each achievement
    for (const achievement of achievements) {
      const name = achievement.name;

      let progress = 0;
      let target = 1;

      if (name === "First Steps") {
        target = 1;
        progress = Math.min(completedActivities, target);
      }

      else if (name === "Top Performer") {
        target = achievement.requiredXP || 2000;
        progress = Math.min(currentXP, target);
      }

      else if (name === "Community Builder") {
        target = 5;
        progress = Math.min(successfulReferrals, target);
      }

      else if (name === "Elite Member") {
        target = 10;
        progress = Math.min(currentLevelNumber, target);
      }

      const existingProgress = await UserAchievement.findOne({
        user: userId,
        achievement: achievement._id,
      });

      // Preserve previously unlocked achievements
      const isUnlocked =
        existingProgress?.isUnlocked ||
        progress >= target;

      const userAchievement =
        existingProgress ||
        new UserAchievement({
          user: userId,
          achievement: achievement._id,
        });

      userAchievement.progress = Math.max(
        existingProgress?.progress || 0,
        progress
      );

      userAchievement.isUnlocked = isUnlocked;

      if (isUnlocked && !userAchievement.unlockedAt) {
        userAchievement.unlockedAt = new Date();
      }

      await userAchievement.save();
    }

    // Fetch updated progress
    const userAchievements = await UserAchievement.find({
      user: userId,
    });

    const progressMap = new Map();

    userAchievements.forEach((item) => {
      progressMap.set(
        item.achievement.toString(),
        item
      );
    });

    const result = achievements.map((achievement) => {
      const userProgress = progressMap.get(
        achievement._id.toString()
      );

      const progress = userProgress?.progress ?? 0;
      const isUnlocked = userProgress?.isUnlocked ?? false;

      return {
        id: achievement._id,
        name: achievement.name,
        description: achievement.description,
        badgeImage: achievement.badgeImage,
        requirement: achievement.unlockRequirements,
        requiredXP: achievement.requiredXP,
        progress,
        status: isUnlocked
          ? "Earned"
          : progress > 0
            ? "In Progress"
            : "Locked",
        unlockedAt: userProgress?.unlockedAt ?? null,
      };
    });

    return res.status(200).json({
      success: true,
      achievements: result,
    });

  } catch (error) {
    console.error("Get achievements error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch achievements",
    });
  }
};

module.exports = { getMyAchievements };
