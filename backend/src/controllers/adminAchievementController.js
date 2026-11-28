
const mongoose = require("mongoose");
const Achievement = require("../models/Achievement");
const AdminAuditLog = require("../models/AdminAuditLog");

// Get all achievements (including inactive)
const getAllAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: achievements.length,
      achievements,
    });
  } catch (error) {
    console.error("Get achievements error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch achievements.",
    });
  }
};

// Create achievement
const createAchievement = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      name,
      description,
      badgeImage,
      unlockRequirements,
      requiredXP,
      reason,
    } = req.body;

    if (
      !name?.trim() ||
      !description?.trim() ||
      !unlockRequirements?.trim() ||
      !reason?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, description, unlock requirements, and reason are required.",
      });
    }

    const xp = requiredXP === undefined ? 0 : Number(requiredXP);

    if (!Number.isInteger(xp) || xp < 0) {
      return res.status(400).json({
        success: false,
        message: "Required XP must be a non-negative integer.",
      });
    }

    let achievement;

    await session.withTransaction(async () => {
      const created = await Achievement.create(
        [
          {
            name: name.trim(),
            description: description.trim(),
            badgeImage: badgeImage?.trim() || null,
            unlockRequirements: unlockRequirements.trim(),
            requiredXP: xp,
            isActive: true,
          },
        ],
        { session }
      );

      achievement = created[0];

      await AdminAuditLog.create(
        [
          {
            admin: req.admin.id,
            action: "ACHIEVEMENT_CREATED",
            affectedRecord: achievement._id.toString(),
            affectedModel: "Achievement",
            reason: reason.trim(),
            changeSummary: `Created achievement: ${achievement.name}. Required XP: ${xp}.`,
            ipAddress: req.ip,
          },
        ],
        { session }
      );
    });

    return res.status(201).json({
      success: true,
      message: "Achievement created successfully.",
      achievement,
    });
  } catch (error) {
    console.error("Create achievement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create achievement.",
    });
  } finally {
    await session.endSession();
  }
};

// Update achievement details
const updateAchievement = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { achievementId } = req.params;
    const {
      name,
      description,
      badgeImage,
      unlockRequirements,
      requiredXP,
      reason,
    } = req.body;

    if (!mongoose.isValidObjectId(achievementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid achievement ID.",
      });
    }

    if (
      !name?.trim() ||
      !description?.trim() ||
      !unlockRequirements?.trim() ||
      !reason?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, description, unlock requirements, and reason are required.",
      });
    }

    const xp = Number(requiredXP);

    if (!Number.isInteger(xp) || xp < 0) {
      return res.status(400).json({
        success: false,
        message: "Required XP must be a non-negative integer.",
      });
    }

    let updatedAchievement;

    await session.withTransaction(async () => {
      const achievement = await Achievement.findById(achievementId).session(
        session
      );

      if (!achievement) {
        throw new Error("ACHIEVEMENT_NOT_FOUND");
      }

      const previousName = achievement.name;
      const previousXP = achievement.requiredXP;

      achievement.name = name.trim();
      achievement.description = description.trim();
      achievement.badgeImage = badgeImage?.trim() || null;
      achievement.unlockRequirements = unlockRequirements.trim();
      achievement.requiredXP = xp;

      await achievement.save({ session });

      await AdminAuditLog.create(
        [
          {
            admin: req.admin.id,
            action: "ACHIEVEMENT_UPDATED",
            affectedRecord: achievement._id.toString(),
            affectedModel: "Achievement",
            reason: reason.trim(),
            changeSummary: `Updated achievement "${previousName}" to "${achievement.name}". Required XP: ${previousXP} -> ${xp}.`,
            ipAddress: req.ip,
          },
        ],
        { session }
      );

      updatedAchievement = achievement;
    });

    return res.status(200).json({
      success: true,
      message: "Achievement updated successfully.",
      achievement: updatedAchievement,
    });
  } catch (error) {
    if (error.message === "ACHIEVEMENT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Achievement not found.",
      });
    }

    console.error("Update achievement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update achievement.",
    });
  } finally {
    await session.endSession();
  }
};

// Activate or deactivate achievement
const updateAchievementStatus = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { achievementId } = req.params;
    const { isActive, reason } = req.body;

    if (!mongoose.isValidObjectId(achievementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid achievement ID.",
      });
    }

    if (typeof isActive !== "boolean" || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid status and reason are required.",
      });
    }

    let updatedAchievement;

    await session.withTransaction(async () => {
      const achievement = await Achievement.findById(achievementId).session(
        session
      );

      if (!achievement) {
        throw new Error("ACHIEVEMENT_NOT_FOUND");
      }

      const previousStatus = achievement.isActive;
      achievement.isActive = isActive;

      await achievement.save({ session });

      await AdminAuditLog.create(
        [
          {
            admin: req.admin.id,
            action: isActive
              ? "ACHIEVEMENT_ACTIVATED"
              : "ACHIEVEMENT_DEACTIVATED",
            affectedRecord: achievement._id.toString(),
            affectedModel: "Achievement",
            reason: reason.trim(),
            changeSummary: `${achievement.name}: ${previousStatus ? "Active" : "Inactive"} -> ${isActive ? "Active" : "Inactive"}.`,
            ipAddress: req.ip,
          },
        ],
        { session }
      );

      updatedAchievement = achievement;
    });

    return res.status(200).json({
      success: true,
      message: `Achievement ${isActive ? "activated" : "deactivated"} successfully.`,
      achievement: updatedAchievement,
    });
  } catch (error) {
    if (error.message === "ACHIEVEMENT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Achievement not found.",
      });
    }

    console.error("Update achievement status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update achievement status.",
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getAllAchievements,
  createAchievement,
  updateAchievement,
  updateAchievementStatus,
};
