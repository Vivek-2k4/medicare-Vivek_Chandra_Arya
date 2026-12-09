import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";

// ==================== GET ALL DOCTORS ====================

export const getAllDoctors = async ({
  specialization,
  search,
}) => {
  const doctors = await prisma.doctor.findMany({
    where: {
      available: true,
      user: {
        isActive: true,
      },
      ...(specialization && {
        specialization: {
          equals: specialization,
          mode: "insensitive",
        },
      }),
      ...(search && {
        OR: [
          {
            specialization: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            user: {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
          },
        ],
      }),
    },
    select: {
      id: true,
      specialization: true,
      qualification: true,
      experience: true,
      consultationFee: true,
      bio: true,
      available: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return doctors;
};

// ==================== GET DOCTOR BY ID ====================

export const getDoctorById = async (doctorId) => {
  const doctor = await prisma.doctor.findFirst({
    where: {
      id: doctorId,
      available: true,
      user: {
        isActive: true,
      },
    },
    select: {
      id: true,
      specialization: true,
      qualification: true,
      experience: true,
      consultationFee: true,
      bio: true,
      available: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });

  if (!doctor) {
    const error = new Error("Doctor not found.");
    error.statusCode = 404;
    throw error;
  }

  return doctor;
};

// ==================== CREATE DOCTOR ====================

export const createDoctor = async (data) => {
  // Check duplicate email
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    const error = new Error(
      "An account with this email already exists."
    );
    error.statusCode = 409;
    throw error;
  }

  // Check duplicate phone number
  if (data.phone) {
    const existingPhone = await prisma.user.findUnique({
      where: {
        phone: data.phone,
      },
    });

    if (existingPhone) {
      const error = new Error(
        "This phone number is already registered."
      );
      error.statusCode = 409;
      throw error;
    }
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  try {
    const doctor = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          phone: data.phone || null,
          role: "DOCTOR",
        },
      });

      return tx.doctor.create({
        data: {
          userId: user.id,
          specialization: data.specialization,
          qualification: data.qualification,
          experience: data.experience,
          consultationFee: data.consultationFee,
          bio: data.bio,
        },
        select: {
          id: true,
          specialization: true,
          qualification: true,
          experience: true,
          consultationFee: true,
          bio: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              role: true,
            },
          },
        },
      });
    });

    return doctor;
  } catch (error) {
    // Handle database unique constraint violations
    if (error.code === "P2002") {
      const conflictError = new Error(
        "An account with this email or phone number already exists."
      );

      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};