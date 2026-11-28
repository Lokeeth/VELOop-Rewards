
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("node:readline/promises");

const AdminUser = require("../models/AdminUser");

const ask = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function createSuperAdmin() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    if (process.env.NODE_ENV === "production") {
      throw new Error("This setup script is disabled in production.");
    }

    const existingSuperAdmin = await AdminUser.exists({
      role: "super_admin"
    });

    if (existingSuperAdmin) {
      console.log("A Super Admin already exists.");
      return;
    }

    const fullName = (await ask.question("Admin full name: ")).trim();
    const email = (await ask.question("Admin email: ")).trim().toLowerCase();
    const password = await ask.question("Admin password (minimum 12 characters): ");

    if (!fullName || !email.includes("@") || password.length < 12) {
      throw new Error("Invalid name, email or password.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await AdminUser.create({
      fullName,
      email,
      password: passwordHash,
      role: "super_admin",
      isActive: true
    });

    console.log("Super Admin account created successfully.");

  } catch (error) {
    console.error("Setup failed:", error.message);
  } finally {
    await mongoose.disconnect();
    ask.close();
  }
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await createSuperAdmin();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    await mongoose.disconnect();
    ask.close();
  }
}

main();
