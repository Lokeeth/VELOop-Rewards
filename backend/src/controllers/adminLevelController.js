
const mongoose = require("mongoose");
const LevelConfiguration = require("../models/LevelConfiguration");
const AdminAuditLog = require("../models/AdminAuditLog");

// Check that active levels have increasing XP thresholds.
const validateActiveLevels = (levels) => {
  const activeLevels = levels
    .filter((level) => level.isActive)
    .sort((a, b) => a.levelNumber - b.levelNumber);

  if (activeLevels.length === 0) {
    throw new Error("At least one active level must remain.");
  }

  for (let i = 1; i < activeLevels.length; i++) {
    if (activeLevels[i].requiredXP <= activeLevels[i - 1].requiredXP) {
      throw new Error(
        "Active levels must have strictly increasing XP requirements."
      );
    }
  }
};

// GET: View all levels, including inactive levels.
const getAllLevels = async (req, res) => {
  try {
    const levels = await LevelConfiguration.find({})
      .sort({ levelNumber: 1 });

    return res.status(200).json({
      success: true,
      count: levels.length,
      levels,
    });
  } catch (error) {
    console.error("Get levels error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch level configurations.",
    });
  }
};

// POST: Create a new level.
const createLevel = async (req, res) => {
  const { levelNumber, levelName, requiredXP, badgeImage, description, reason } =
    req.body;

  if (
    !Number.isInteger(Number(levelNumber)) ||
    Number(levelNumber) < 1 ||
    !Number.isInteger(Number(requiredXP)) ||
    Number(requiredXP) < 0 ||
    !levelName?.trim() ||
    !reason?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid level number, name, XP requirement, and reason.",
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const level = new LevelConfiguration({
      levelNumber: Number(levelNumber),
      levelName: levelName.trim(),
      requiredXP: Number(requiredXP),
      badgeImage: badgeImage?.trim() || null,
      description: description?.trim() || "",
      isActive: true,
    });

    await level.save({ session });

    const allLevels = await LevelConfiguration.find({}).session(session);
    validateActiveLevels(allLevels);

    await AdminAuditLog.create(
      [
        {
          admin: req.admin.id,
          action: "LEVEL_CREATED",
          affectedRecord: String(level._id),
          affectedModel: "LevelConfiguration",
          reason: reason.trim(),
          changeSummary: `Created level ${level.levelNumber} (${level.levelName}) with ${level.requiredXP} XP required.`,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Level created successfully.",
      level,
    });
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That level number already exists.",
      });
    }

    if (error.message.includes("Active levels")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create level error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create level.",
    });
  } finally {
    session.endSession();
  }
};

// PUT: Update a level's configuration.
const updateLevel = async (req, res) => {
  const { levelNumber, levelName, requiredXP, badgeImage, description, reason } =
    req.body;

  if (
    !Number.isInteger(Number(levelNumber)) ||
    Number(levelNumber) < 1 ||
    !Number.isInteger(Number(requiredXP)) ||
    Number(requiredXP) < 0 ||
    !levelName?.trim() ||
    !reason?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide valid level details and a reason for the change.",
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const level = await LevelConfiguration.findById(req.params.levelId).session(
      session
    );

    if (!level) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Level not found.",
      });
    }

    const previousValues = {
      levelNumber: level.levelNumber,
      levelName: level.levelName,
      requiredXP: level.requiredXP,
      isActive: level.isActive,
    };

    level.levelNumber = Number(levelNumber);
    level.levelName = levelName.trim();
    level.requiredXP = Number(requiredXP);
    level.badgeImage = badgeImage?.trim() || null;
    level.description = description?.trim() || "";

    await level.save({ session });

    const allLevels = await LevelConfiguration.find({}).session(session);
    validateActiveLevels(allLevels);

    await AdminAuditLog.create(
      [
        {
          admin: req.admin.id,
          action: "LEVEL_UPDATED",
          affectedRecord: String(level._id),
          affectedModel: "LevelConfiguration",
          reason: reason.trim(),
          changeSummary:
            `Updated level ${level.levelNumber}. ` +
            `Previous: ${JSON.stringify(previousValues)}. ` +
            `New: ${JSON.stringify({
              levelNumber: level.levelNumber,
              levelName: level.levelName,
              requiredXP: level.requiredXP,
              isActive: level.isActive,
            })}.`,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "Level updated successfully.",
      level,
    });
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That level number already exists.",
      });
    }

    if (error.message.includes("Active levels")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update level error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update level.",
    });
  } finally {
    session.endSession();
  }
};

// PATCH: Activate or deactivate a level.
const updateLevelStatus = async (req, res) => {
  const { isActive, reason } = req.body;

  if (typeof isActive !== "boolean" || !reason?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid status and reason.",
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const level = await LevelConfiguration.findById(req.params.levelId).session(
      session
    );

    if (!level) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Level not found.",
      });
    }

    const previousStatus = level.isActive;
    level.isActive = isActive;

    await level.save({ session });

    const allLevels = await LevelConfiguration.find({}).session(session);
    validateActiveLevels(allLevels);

    await AdminAuditLog.create(
      [
        {
          admin: req.admin.id,
          action: isActive ? "LEVEL_ACTIVATED" : "LEVEL_DEACTIVATED",
          affectedRecord: String(level._id),
          affectedModel: "LevelConfiguration",
          reason: reason.trim(),
          changeSummary:
            `Changed level ${level.levelNumber} status from ` +
            `${previousStatus ? "active" : "inactive"} to ` +
            `${isActive ? "active" : "inactive"}.`,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: `Level ${isActive ? "activated" : "deactivated"} successfully.`,
      level,
    });
  } catch (error) {
    await session.abortTransaction();

    if (error.message.includes("Active levels")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update level status error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update level status.",
    });
  } finally {
    session.endSession();
  }
};

module.exports = {
  getAllLevels,
  createLevel,
  updateLevel,
  updateLevelStatus,
};
