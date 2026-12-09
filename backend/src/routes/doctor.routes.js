import express from "express";

import {
  getDoctors,
  getDoctor,
  addDoctor,
} from "../controllers/doctor.controller.js";

import { protect, authorize } from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import { createDoctorSchema } from "../utils/doctor.validation.js";

const router = express.Router();

// ==================== PUBLIC ROUTES ====================

// Get all available doctors
router.get("/", getDoctors);

// Get individual doctor details
router.get("/:id", getDoctor);

// ==================== ADMIN ROUTES ====================

// Create a new doctor (ADMIN only)
router.post(
  "/",
  protect,
  authorize("ADMIN"),
  validate(createDoctorSchema),
  addDoctor
);

export default router;