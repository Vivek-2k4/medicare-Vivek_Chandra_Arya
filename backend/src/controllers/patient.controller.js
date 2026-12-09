import {
  getAllPatients,
  getPatientById,
} from "../services/patient.service.js";

// ==================== GET ALL PATIENTS ====================

export const getPatients = async (req, res, next) => {
  try {
    const patients = await getAllPatients({
      search: req.query.search,
    });

    res.status(200).json({
      success: true,
      message: "Patients fetched successfully.",
      count: patients.length,
      data: {
        patients,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET PATIENT BY ID ====================

export const getPatient = async (req, res, next) => {
  try {
    const patient = await getPatientById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Patient details fetched successfully.",
      data: {
        patient,
      },
    });
  } catch (error) {
    next(error);
  }
};