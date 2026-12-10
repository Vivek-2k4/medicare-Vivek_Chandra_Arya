import express from "express";

import {
  getOrders,
  updateOrderStatus,
} from "../controllers/pharmacistDashboard.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require PHARMACIST authentication
router.use(protect, authorize("PHARMACIST"));

// Get all patient orders
router.get("/orders", getOrders);

// Update order status
router.patch("/orders/:id/status", updateOrderStatus);

export default router;