
require("dotenv").config();

const mongoose = require("mongoose");
const Achievement = require("../models/Achievement");

const demoAchievements = [
  {
    name: "First Steps",
    description: "Complete your first activity",
    unlockRequirements: "Complete 1 activity",
    requiredXP: 0,
  },
  {
    name: "Top Performer",
    description: "Reach 2,000 XP",
    unlockRequirements: "Earn 2,000 XP",
    requiredXP: 2000,
  },
  {
    name: "Community Builder",
    description: "Refer 5 new users",
    unlockRequirements: "Complete 5 successful referrals",
    requiredXP: 0,
  },
  {
    name: "Elite Member",
    description: "Reach Level 10",
    unlockRequirements: "Reach Level 10",
    requiredXP: 0,
  },
];

const seedAchievements = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Seeding is disabled in production.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    for (const achievement of demoAchievements) {
      await Achievement.updateOne(
        { name: achievement.name },
        { $setOnInsert: achievement },
        { upsert: true }
      );
    }

    console.log("Demo achievements seeded successfully!");
  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    await mongoose.disconnect();
  }
};

seedAchievements();
