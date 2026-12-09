import "dotenv/config";
import bcrypt from "bcrypt";

import { prisma } from "../src/config/prisma.js";

const seedAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Admin environment variables are missing.");
    }

    if (password.length < 12 || password.length > 72) {
      throw new Error("Admin password must contain 12–72 characters.");
    }

    // Check whether admin already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      if (existingUser.role !== "ADMIN") {
        throw new Error(
          "This email already belongs to a non-admin account."
        );
      }

      console.log("Admin account already exists.");
      return;
    }

    // Hash admin password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin account
    const admin = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "ADMIN",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log("Admin account created successfully!");
    console.log(admin);
  } catch (error) {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedAdmin();