import express from "express";

import {
  getDashboard,
  getMyAppointments,
  getMyAppointment,
  updateMyAppointmentStatus,
} from "../controllers/doctorDashboard.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require DOCTOR authentication
router.use(protect, authorize("DOCTOR"));

// Get doctor dashboard and statistics
router.get("/", getDashboard);

// Get appointments assigned to logged-in doctor
router.get("/appointments", getMyAppointments);

// Get individual appointment details
router.get("/appointments/:id", getMyAppointment);

// Update appointment status
router.patch(
  "/appointments/:id/status",
  updateMyAppointmentStatus
);

export default router;