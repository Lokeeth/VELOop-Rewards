
const User = require("../models/User");
const LevelConfiguration = require("../models/LevelConfiguration");

const getMyLevelProgress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("currentXP");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const currentXP = user.currentXP || 0;

    const levels = await LevelConfiguration.find({
      isActive: true
    }).sort({ requiredXP: 1 });

    if (levels.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No active level configurations found."
      });
    }

    // Find the highest level threshold reached by the user.
    let currentLevel = null;

    for (const level of levels) {
      if (currentXP >= level.requiredXP) {
        currentLevel = level;
      } else {
        break;
      }
    }

    // If the user hasn't reached the first threshold yet,
    // use the first configured level as the starting level.
    if (!currentLevel) {
      currentLevel = levels[0];
    }

    const currentIndex = levels.findIndex(
      (level) => level._id.equals(currentLevel._id)
    );

    const nextLevel = levels[currentIndex + 1] || null;

    const currentLevelXP = currentLevel.requiredXP;
    const nextLevelXP = nextLevel
      ? nextLevel.requiredXP
      : currentLevelXP;

    const xpRequired = nextLevel
      ? nextLevelXP - currentLevelXP
      : 0;

    const xpEarned = nextLevel
      ? Math.max(0, currentXP - currentLevelXP)
      : 0;

    const progressPercentage = nextLevel && xpRequired > 0
      ? Math.min(100, (xpEarned / xpRequired) * 100)
      : 100;

    const remainingXP = nextLevel
      ? Math.max(0, nextLevelXP - currentXP)
      : 0;

    return res.status(200).json({
      success: true,
      levelProgress: {
        currentLevel: currentLevel.levelNumber,
        currentLevelName: currentLevel.levelName,
        currentXP,
        currentLevelXP,
        nextLevel: nextLevel
          ? nextLevel.levelNumber
          : null,
        nextLevelName: nextLevel
          ? nextLevel.levelName
          : null,
        nextLevelXP: nextLevel
          ? nextLevel.requiredXP
          : null,
        remainingXP,
        progressPercentage: Number(
          progressPercentage.toFixed(2)
        ),
        badgeImage: currentLevel.badgeImage
      }
    });

  } catch (error) {
    console.error("Level progress error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch level progress."
    });
  }
};

module.exports = { getMyLevelProgress };
