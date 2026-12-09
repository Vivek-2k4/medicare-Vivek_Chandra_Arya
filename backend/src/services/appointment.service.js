import { prisma } from "../config/prisma.js";

// ==================== GET ALL APPOINTMENTS ====================

export const getAllAppointments = async ({ search, status }) => {
  const appointments = await prisma.appointment.findMany({
    where: {
      ...(status && { status }),

      ...(search && {
        OR: [
          {
            patient: {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
          },
          {
            doctor: {
              user: {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
          },
          {
            reason: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }),
    },

    include: {
      patient: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },

      doctor: {
        select: {
          id: true,
          specialization: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },

      prescription: {
        select: {
          id: true,
          diagnosis: true,
        },
      },
    },

    orderBy: {
      appointmentDate: "desc",
    },
  });

  return appointments;
};

// ==================== GET APPOINTMENT BY ID ====================

export const getAppointmentById = async (appointmentId) => {
  const appointment = await prisma.appointment.findUnique({
    where: {
      id: appointmentId,
    },

    include: {
      patient: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },

      doctor: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      },

      prescription: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!appointment) {
    const error = new Error("Appointment not found.");
    error.statusCode = 404;
    throw error;
  }

  return appointment;
};

// ==================== UPDATE APPOINTMENT STATUS ====================

export const updateAppointmentStatus = async (
  appointmentId,
  status
) => {
  const allowedStatuses = [
    "PENDING",
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
  ];

  if (!allowedStatuses.includes(status)) {
    const error = new Error("Invalid appointment status.");
    error.statusCode = 400;
    throw error;
  }

  const existingAppointment = await prisma.appointment.findUnique({
    where: {
      id: appointmentId,
    },
  });

  if (!existingAppointment) {
    const error = new Error("Appointment not found.");
    error.statusCode = 404;
    throw error;
  }

  const appointment = await prisma.appointment.update({
    where: {
      id: appointmentId,
    },

    data: {
      status,
    },

    include: {
      patient: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },

      doctor: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return appointment;
};