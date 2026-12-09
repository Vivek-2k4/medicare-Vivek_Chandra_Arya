import express from "express";

import {
  getPatients,
  getPatient,
} from "../controllers/patient.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin-only access
router.use(protect);
router.use(authorize("ADMIN"));

// Get all patients
router.get("/", getPatients);

// Get individual patient
router.get("/:id", getPatient);

export default router;