const mongoose = require("mongoose");

const levelConfigurationSchema = new mongoose.Schema(
  {
    levelNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },

    levelName: {
      type: String,
      required: true,
      trim: true,
    },

    requiredXP: {
      type: Number,
      required: true,
      min: 0,
    },

    badgeImage: {
      type: String,
      default: null,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const LevelConfiguration = mongoose.model(
  "LevelConfiguration",
  levelConfigurationSchema
);

module.exports = LevelConfiguration;