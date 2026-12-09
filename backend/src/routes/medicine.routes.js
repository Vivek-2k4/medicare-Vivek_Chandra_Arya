import express from "express";

import {
  getMedicines,
  getMedicine,
  addMedicine,
  editMedicine,
  changeMedicineStatus,
  getCategories,
} from "../controllers/medicine.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  createMedicineSchema,
  updateMedicineSchema,
} from "../utils/medicine.validation.js";

const router = express.Router();

// All medicine routes require an authenticated PHARMACIST
router.use(protect, authorize("PHARMACIST"));

// ==================== MEDICINE ROUTES ====================

// Get all medicines
router.get("/", getMedicines);

// Get medicine categories
router.get("/categories", getCategories);

// Get individual medicine
router.get("/:id", getMedicine);

// Add new medicine
router.post(
  "/",
  validate(createMedicineSchema),
  addMedicine
);

// Update medicine
router.put(
  "/:id",
  validate(updateMedicineSchema),
  editMedicine
);

// Activate / deactivate medicine
router.patch("/:id/status", changeMedicineStatus);

export default router;