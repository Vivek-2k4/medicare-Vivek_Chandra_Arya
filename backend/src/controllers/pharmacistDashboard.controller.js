import {
  getAllPatientOrders,
  updatePatientOrderStatus,
} from "../services/pharmacistDashboard.service.js";

// ==================== GET ALL ORDERS ====================

export const getOrders = async (req, res, next) => {
  try {
    const orders = await getAllPatientOrders();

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

// ==================== UPDATE ORDER STATUS ====================

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const order = await updatePatientOrderStatus(
      req.params.id,
      status
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};
