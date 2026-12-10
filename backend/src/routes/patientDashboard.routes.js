import express from "express";

import {
  getDashboard,
  getProfile,
  getAppointments,
  bookAppointment,
  cancelAppointment,
  getPrescriptions,
  getMedicines,
  placeOrder,
  getOrders,
} from "../controllers/patientDashboard.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require PATIENT authentication
router.use(protect, authorize("PATIENT"));

// Dashboard statistics
router.get("/", getDashboard);

// Patient profile
router.get("/profile", getProfile);

// Patient appointments
router.get("/appointments", getAppointments);

// Book an appointment
router.post("/appointments", bookAppointment);

// Cancel an appointment
router.patch("/appointments/:id/cancel", cancelAppointment);

// Patient prescriptions
router.get("/prescriptions", getPrescriptions);

// ==================== PATIENT MEDICINES ====================

router.get("/medicines", getMedicines);

// ==================== PATIENT ORDERS ====================

router.post("/orders", placeOrder);
router.get("/orders", getOrders);

export default router;