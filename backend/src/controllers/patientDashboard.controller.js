import {
  getPatientDashboard,
  getPatientProfile,
  getPatientAppointments,
  bookPatientAppointment,
  cancelPatientAppointment,
  getPatientPrescriptions,
  getAvailableMedicines,
  placePatientOrder,
  getPatientOrders,
} from "../services/patientDashboard.service.js";

// ==================== GET DASHBOARD ====================

export const getDashboard = async (req, res, next) => {
  try {
    const data = await getPatientDashboard(req.user.id);

    res.status(200).json({
      success: true,
      message: "Patient dashboard fetched successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET PROFILE ====================

export const getProfile = async (req, res, next) => {
  try {
    const patient = await getPatientProfile(req.user.id);

    res.status(200).json({
      success: true,
      message: "Patient profile fetched successfully.",
      data: { patient },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET APPOINTMENTS ====================

export const getAppointments = async (req, res, next) => {
  try {
    const appointments = await getPatientAppointments(
      req.user.id,
      { status: req.query.status }
    );

    res.status(200).json({
      success: true,
      message: "Patient appointments fetched successfully.",
      count: appointments.length,
      data: { appointments },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== BOOK APPOINTMENT ====================

export const bookAppointment = async (req, res, next) => {
  try {
    const appointment = await bookPatientAppointment(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== CANCEL APPOINTMENT ====================

export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await cancelPatientAppointment(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET PRESCRIPTIONS ====================

export const getPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await getPatientPrescriptions(req.user.id);

    res.status(200).json({
      success: true,
      message: "Patient prescriptions fetched successfully.",
      count: prescriptions.length,
      data: { prescriptions },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET AVAILABLE MEDICINES ====================

export const getMedicines = async (req, res, next) => {
  try {
    const medicines = await getAvailableMedicines({
      search: req.query.search,
      category: req.query.category,
    });

    res.status(200).json({
      success: true,
      message: "Available medicines fetched successfully.",
      count: medicines.length,
      data: { medicines },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== PLACE MEDICINE ORDER ====================

export const placeOrder = async (req, res, next) => {
  try {
    const order = await placePatientOrder(req.user.id, req.body);

    res.status(201).json({
      success: true,
      message: "Medicine order placed successfully.",
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET PATIENT ORDERS ====================

export const getOrders = async (req, res, next) => {
  try {
    const orders = await getPatientOrders(req.user.id);

    res.status(200).json({
      success: true,
      message: "Patient orders fetched successfully.",
      count: orders.length,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};