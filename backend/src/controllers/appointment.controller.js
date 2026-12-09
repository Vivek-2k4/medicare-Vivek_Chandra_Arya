import {
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus,
} from "../services/appointment.service.js";

// ==================== GET ALL APPOINTMENTS ====================

export const getAppointments = async (req, res, next) => {
  try {
    const appointments = await getAllAppointments({
      search: req.query.search,
      status: req.query.status,
    });

    res.status(200).json({
      success: true,
      message: "Appointments fetched successfully.",
      count: appointments.length,
      data: {
        appointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET APPOINTMENT BY ID ====================

export const getAppointment = async (req, res, next) => {
  try {
    const appointment = await getAppointmentById(req.params.id);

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

export const changeAppointmentStatus = async (req, res, next) => {
  try {
    const appointment = await updateAppointmentStatus(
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
