// One-time script to create an admin account in the database.
// The old frontend had a hardcoded fake admin login that never touched
// MongoDB, so there is no real admin user yet. Run this once:
//
//   node seedAdmin.js
//
// Then log in at /adminlogin with the email/password below (change them first).

const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./Models/user");
const { hashPassword } = require("./Utils/auth");

const ADMIN_EMAIL = "admin@lakshmicollege.com";
const ADMIN_PASSWORD = "ChangeMe123!"; // change this before/after running

(async () => {
  const connectionUri = process.env.MONGO_URI || process.env.MONGO_URI_LOCAL;

  if (!connectionUri) {
    console.error("No MONGO_URI or MONGO_URI_LOCAL set in environment");
    process.exit(1);
  }

  try {
    await mongoose.connect(connectionUri);
    console.log("MongoDB Connected");

    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      existing.role = "admin";
      await existing.save();
      console.log(`Existing user ${ADMIN_EMAIL} promoted to admin.`);
    } else {
      const hashedPassword = await hashPassword(ADMIN_PASSWORD);
      await User.create({
        username: "Admin",
        email: ADMIN_EMAIL,
        mobile: "0000000000",
        password: hashedPassword,
        role: "admin",
      });
      console.log(`Admin user created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
      console.log("Please log in and consider changing this password.");
    }
  } catch (err) {
    console.error("Failed to seed admin:", err.message || err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
