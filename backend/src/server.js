import "dotenv/config";
import authRoutes from "./routes/auth.routes.js";
import doctorRoutes from "./routes/doctor.routes.js";

import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import patientRoutes from "./routes/patient.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import doctorDashboardRoutes from "./routes/doctorDashboard.routes.js";
import patientDashboardRoutes from "./routes/patientDashboard.routes.js";
import medicineRoutes from "./routes/medicine.routes.js";
import pharmacistDashboardRoutes from "./routes/pharmacistDashboard.routes.js";

const app = express();

// ==================== MIDDLEWARE ====================

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ==================== API ROUTES ====================

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/doctor-dashboard", doctorDashboardRoutes);
app.use("/api/patient-dashboard", patientDashboardRoutes);
app.use("/api/pharmacist-dashboard", pharmacistDashboardRoutes);
app.use("/api/medicines", medicineRoutes);

// ==================== HEALTH CHECK ====================

app.get("/api/health", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "MediCare API is running successfully.",
      database: "Connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

// ==================== 404 HANDLER ====================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// ==================== GLOBAL ERROR HANDLER ====================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error."
        : err.message,
  });
});

// ==================== SERVER STARTUP ====================

const PORT = process.env.PORT || 5000;

let server;

const startServer = async () => {
  try {
    await prisma.$connect();

    console.log("Database connected successfully.");

    server = app.listen(PORT, () => {
      console.log(`MediCare server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

// ==================== GRACEFUL SHUTDOWN ====================

const shutdown = async () => {
  console.log("\nShutting down MediCare server...");

  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      console.log("Database disconnected.");
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();