import {
  getAllDoctors,
  getDoctorById,
  createDoctor,
} from "../services/doctor.service.js";

// ==================== GET ALL DOCTORS ====================

export const getDoctors = async (req, res, next) => {
  try {
    const doctors = await getAllDoctors({
      specialization: req.query.specialization,
      search: req.query.search,
    });

    res.status(200).json({
      success: true,
      message: "Doctors fetched successfully.",
      count: doctors.length,
      data: {
        doctors,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET DOCTOR BY ID ====================

export const getDoctor = async (req, res, next) => {
  try {
    const doctor = await getDoctorById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Doctor details fetched successfully.",
      data: {
        doctor,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== CREATE DOCTOR ====================

export const addDoctor = async (req, res, next) => {
  try {
    const doctor = await createDoctor(req.body);

    res.status(201).json({
      success: true,
      message: "Doctor created successfully.",
      data: {
        doctor,
      },
    });
  } catch (error) {
    next(error);
  }
};