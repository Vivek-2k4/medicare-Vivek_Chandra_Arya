import {
  getAllMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  toggleMedicineStatus,
  getMedicineCategories,
} from "../services/medicine.service.js";

// ==================== GET ALL MEDICINES ====================

export const getMedicines = async (req, res, next) => {
  try {
    const medicines = await getAllMedicines({
      search: req.query.search,
      category: req.query.category,
      stockStatus: req.query.stockStatus,
      includeInactive: req.query.includeInactive === "true",
    });

    res.status(200).json({
      success: true,
      message: "Medicines fetched successfully.",
      count: medicines.length,
      data: {
        medicines,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET MEDICINE BY ID ====================

export const getMedicine = async (req, res, next) => {
  try {
    const medicine = await getMedicineById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Medicine details fetched successfully.",
      data: {
        medicine,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== CREATE MEDICINE ====================

export const addMedicine = async (req, res, next) => {
  try {
    const medicine = await createMedicine(req.body);

    res.status(201).json({
      success: true,
      message: "Medicine added successfully.",
      data: {
        medicine,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== UPDATE MEDICINE ====================

export const editMedicine = async (req, res, next) => {
  try {
    const medicine = await updateMedicine(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully.",
      data: {
        medicine,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== TOGGLE MEDICINE STATUS ====================

export const changeMedicineStatus = async (req, res, next) => {
  try {
    const medicine = await toggleMedicineStatus(req.params.id);

    res.status(200).json({
      success: true,
      message: medicine.isActive
        ? "Medicine activated successfully."
        : "Medicine deactivated successfully.",
      data: {
        medicine,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET MEDICINE CATEGORIES ====================

export const getCategories = async (req, res, next) => {
  try {
    const categories = await getMedicineCategories();

    res.status(200).json({
      success: true,
      message: "Medicine categories fetched successfully.",
      data: {
        categories,
      },
    });
  } catch (error) {
    next(error);
  }
};