
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const AdminUser = require("./src/models/AdminUser");

const createTestAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = "testadmin@veloop.com";
    const password = "TestAdmin@123";

    const existingAdmin = await AdminUser.findOne({ email });

    if (existingAdmin) {
      console.log("Test admin already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await AdminUser.create({
      fullName: "Test Admin",
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true
    });

    console.log("Test admin created successfully.");
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Role: admin");

  } catch (error) {
    console.error("Test admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createTestAdmin();
