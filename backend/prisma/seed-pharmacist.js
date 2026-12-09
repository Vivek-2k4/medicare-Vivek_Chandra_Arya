import "dotenv/config";
import bcrypt from "bcrypt";

import { prisma } from "../src/config/prisma.js";

const seedPharmacist = async () => {
  try {
    const name = process.env.PHARMACIST_NAME;
    const email = process.env.PHARMACIST_EMAIL?.toLowerCase();
    const password = process.env.PHARMACIST_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Pharmacist environment variables are missing.");
    }

    if (password.length < 8 || password.length > 72) {
      throw new Error(
        "Pharmacist password must contain 8-72 characters."
      );
    }

    // Check whether pharmacist already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      if (existingUser.role !== "PHARMACIST") {
        throw new Error(
          "This email already belongs to a non-pharmacist account."
        );
      }

      console.log("Pharmacist account already exists.");
      return;
    }

    // Hash pharmacist password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create pharmacist account
    const pharmacist = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "PHARMACIST",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log("Pharmacist account created successfully!");
    console.log(pharmacist);
  } catch (error) {
    console.error("Pharmacist seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedPharmacist();