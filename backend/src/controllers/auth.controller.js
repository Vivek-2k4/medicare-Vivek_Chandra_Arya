import { registerUser, loginUser } from "../services/auth.service.js";

// ==================== REGISTER ====================

export const register = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "Account registered successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== LOGIN ====================

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== GET CURRENT USER ====================

export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "User profile fetched successfully.",
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
};