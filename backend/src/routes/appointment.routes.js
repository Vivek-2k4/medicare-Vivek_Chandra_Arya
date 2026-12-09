import express from "express";

import {
  getAppointments,
  getAppointment,
  changeAppointmentStatus,
} from "../controllers/appointment.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All appointment routes require ADMIN authentication
router.use(protect, authorize("ADMIN"));

// Get all appointments
router.get("/", getAppointments);

// Get individual appointment
router.get("/:id", getAppointment);

// Update appointment status
router.patch("/:id/status", changeAppointmentStatus);

export default router;