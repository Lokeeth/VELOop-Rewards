
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("node:readline/promises");
const AdminUser = require("../models/AdminUser");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function main() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = (await rl.question("Admin email: "))
      .trim()
      .toLowerCase();

    const password = await rl.question("Admin password: ");

    const admin = await AdminUser.findOne({ email })
      .select("+password");

    if (!admin) {
      console.log("Admin account not found.");
      return;
    }

    const matches = await bcrypt.compare(password, admin.password);

    console.log(
      matches
        ? "PASSWORD MATCH: Your password is correct."
        : "PASSWORD MISMATCH: The entered password does not match."
    );

  } catch (error) {
    console.error("Verification error:", error.message);
  } finally {
    await mongoose.disconnect();
    rl.close();
  }
}

main();
