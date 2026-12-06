import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Ticket from "../models/Ticket.js";

dotenv.config();

const shouldReset = process.argv.includes("--reset");

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "support.admin@gmail.com";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "Admin@123";

const seedDatabase = async () => {
  await connectDB();

  try {
    if (shouldReset) {
      await Ticket.deleteMany({});
      await User.deleteMany({});
      console.log("Cleared existing users and tickets");
    }

    let admin = await User.findOne({ email: ADMIN_EMAIL });
    if (!admin) {
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      admin = await User.create({
        name: "Support Admin",
        email: ADMIN_EMAIL,
        password: hashedPassword,
        role: "admin",
      });
      console.log(`Created admin account: ${ADMIN_EMAIL}`);
    } else {
      console.log(`Admin account already exists: ${ADMIN_EMAIL}`);
    }

    const existingTicketCount = await Ticket.countDocuments();
    if (existingTicketCount === 0) {
      const userPassword = await bcrypt.hash("User@123", 10);

      let priya = await User.findOne({ email: "priya@gmail.com" });
      if (!priya) {
        priya = await User.create({
          name: "Priya Sharma",
          email: "priya@gmail.com",
          password: userPassword,
          role: "user",
        });
      }

      let rahul = await User.findOne({ email: "rahul@gmail.com" });
      if (!rahul) {
        rahul = await User.create({
          name: "Rahul Verma",
          email: "rahul@gmail.com",
          password: userPassword,
          role: "user",
        });
      }

      await Ticket.insertMany([
        {
          title: "Unable to download monthly billing invoice",
          description:
            "Clicking the Download PDF button on the Billing page shows a 500 error in the browser console.",
          priority: "High",
          status: "Open",
          createdBy: priya._id,
        },
        {
          title: "Two-factor authentication SMS delayed",
          description:
            "Verification codes are arriving after 10 minutes, causing the login session to time out.",
          priority: "Medium",
          status: "In Progress",
          createdBy: priya._id,
        },
        {
          title: "Dark mode toggle resets after page refresh",
          description:
            "Theme switches back to light mode every time I reload the dashboard.",
          priority: "Low",
          status: "Resolved",
          createdBy: priya._id,
        },
        {
          title: "Profile avatar upload fails for PNG files",
          description:
            "Uploading a 400KB PNG image returns an invalid file format message even though PNG is listed as supported.",
          priority: "Medium",
          status: "Open",
          createdBy: rahul._id,
        },
        {
          title: "Account locked after password reset",
          description:
            "Reset my password using the email link, but logging in with the new password still says account locked.",
          priority: "High",
          status: "In Progress",
          createdBy: rahul._id,
        },
      ]);

      console.log("Seeded sample users and support tickets");
    } else {
      console.log(`Skipped sample tickets (${existingTicketCount} already exist)`);
    }
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
