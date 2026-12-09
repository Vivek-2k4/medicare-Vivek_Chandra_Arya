import { prisma } from "../config/prisma.js";

// ==================== GET ALL PATIENTS ====================

export const getAllPatients = async ({ search }) => {
  const patients = await prisma.user.findMany({
    where: {
      role: "PATIENT",

      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }),
    },

    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,

      _count: {
        select: {
          appointments: true,
          orders: true,
          labBookings: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return patients;
};

// ==================== GET PATIENT BY ID ====================

export const getPatientById = async (patientId) => {
  const patient = await prisma.user.findFirst({
    where: {
      id: patientId,
      role: "PATIENT",
    },

    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,

      appointments: {
        select: {
          id: true,
          appointmentDate: true,
          status: true,
          reason: true,
          doctor: {
            select: {
              specialization: true,
              user: {
                select: {
                  name: true,
                },
              },
            },
          },
        },

        orderBy: {
          appointmentDate: "desc",
        },
      },

      orders: {
        select: {
          id: true,
          totalAmount: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      },

      labBookings: {
        select: {
          id: true,
          bookingDate: true,
          status: true,
          result: true,
          labTest: {
            select: {
              name: true,
              price: true,
            },
          },
        },

        orderBy: {
          bookingDate: "desc",
        },
      },
    },
  });

  if (!patient) {
    const error = new Error("Patient not found.");
    error.statusCode = 404;
    throw error;
  }

  return patient;
};