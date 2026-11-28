require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function resetPassword() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const user = await User.findOne({
            email: "test1@gmail.com"
        }).select("+password");

        if (!user) {
            throw new Error("Test user not found.");
        }

        const newPassword = "TestUser@2026";

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        console.log("Test user password reset successfully.");

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

resetPassword();