
require("dotenv").config();

const mongoose = require("mongoose");
const LevelConfiguration = require("../models/LevelConfiguration");

// Development-only demonstration thresholds.
// These are NOT official VELoop level rules.
const demoLevels = [
  { levelNumber: 1, levelName: "Beginner", requiredXP: 0 },
  { levelNumber: 2, levelName: "Explorer", requiredXP: 500 },
  { levelNumber: 3, levelName: "Achiever", requiredXP: 1500 },
  { levelNumber: 4, levelName: "Reward Explorer", requiredXP: 3000 },
  { levelNumber: 5, levelName: "Reward Master", requiredXP: 8000 },
];

async function seedLevels() {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Demo seeding is disabled in production.");
    }

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    for (const level of demoLevels) {
      await LevelConfiguration.updateOne(
        { levelNumber: level.levelNumber },
        {
          $setOnInsert: {
            ...level,
            description: "Development demo level",
            isActive: true
          }
        },
        { upsert: true }
      );
    }

    console.log("Demo level configurations seeded successfully.");
  } catch (error) {
    console.error("Level seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedLevels();
