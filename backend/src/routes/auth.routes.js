import express from "express";

import {
  register,
  login,
  getMe,
} from "../controllers/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  registerSchema,
  loginSchema,
} from "../utils/auth.validation.js";

const router = express.Router();

// Register a new patient
router.post("/register", validate(registerSchema), register);

// Login an existing user
router.post("/login", validate(loginSchema), login);

// Get currently authenticated user's profile
router.get("/me", protect, getMe);

export default router;