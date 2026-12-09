import {
  getDoctorDashboard,
  getDoctorAppointments,
  getDoctorAppointmentById,
  updateDoctorAppointmentStatus,
} from "../services/doctorDashboard.service.js";

// ==================== DOCTOR DASHBOARD ====================

export const getDashboard = async (req, res, next) => {
  try {
    const dashboard = await getDoctorDashboard(req.user.id);

    res.status(200).json({
      success: true,
      message: "Doctor dashboard fetched successfully.",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET DOCTOR APPOINTMENTS ====================

export const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await getDoctorAppointments(
      req.user.id,
      {
        search: req.query.search,
        status: req.query.status,
      }
    );

    res.status(200).json({
      success: true,
      message: "Doctor appointments fetched successfully.",
      count: appointments.length,
      data: {
        appointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET APPOINTMENT DETAILS ====================

export const getMyAppointment = async (req, res, next) => {
  try {
    const appointment = await getDoctorAppointmentById(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Appointment details fetched successfully.",
      data: {
        appointment,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== UPDATE APPOINTMENT STATUS ====================

export const updateMyAppointmentStatus = async (
  req,
  res,
  next
) => {
  try {
    const appointment = await updateDoctorAppointmentStatus(
      req.user.id,
      req.params.id,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      data: {
        appointment,
      },
    });
  } catch (error) {
    next(error);
  }
};