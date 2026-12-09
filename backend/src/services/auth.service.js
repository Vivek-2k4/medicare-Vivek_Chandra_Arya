import bcrypt from "bcrypt";

import { prisma } from "../config/prisma.js";
import { generateToken } from "../utils/generateToken.js";

// ==================== REGISTER ====================

export const registerUser = async ({ name, email, password, phone }) => {
  // Check whether the email is already registered
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  // Hash password before storing it
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create patient account
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      phone: phone || null,
      role: "PATIENT",
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });

  const token = generateToken(user);

  return { user, token };
};

// ==================== LOGIN ====================

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  // Check whether account exists
  if (!user) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  // Check whether account is active
  if (!user.isActive) {
    const error = new Error("Your account has been deactivated.");
    error.statusCode = 403;
    throw error;
  }

  // Compare entered password with stored hash
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  // Exclude password from response
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };

  const token = generateToken(safeUser);

  return {
    user: safeUser,
    token,
  };
};