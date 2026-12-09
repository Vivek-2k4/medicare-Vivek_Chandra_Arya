import { prisma } from "../config/prisma.js";

// ==================== GET DOCTOR PROFILE ====================

const getDoctorProfile = async (userId) => {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId,
    },

    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (!doctor) {
    const error = new Error("Doctor profile not found.");
    error.statusCode = 404;
    throw error;
  }

  return doctor;
};

// ==================== GET DOCTOR DASHBOARD ====================

export const getDoctorDashboard = async (userId) => {
  const doctor = await getDoctorProfile(userId);

  const [totalAppointments, pendingAppointments, confirmedAppointments, completedAppointments] =
    await Promise.all([
      prisma.appointment.count({
        where: { doctorId: doctor.id },
      }),

      prisma.appointment.count({
        where: {
          doctorId: doctor.id,
          status: "PENDING",
        },
      }),

      prisma.appointment.count({
        where: {
          doctorId: doctor.id,
          status: "CONFIRMED",
        },
      }),

      prisma.appointment.count({
        where: {
          doctorId: doctor.id,
          status: "COMPLETED",
        },
      }),
    ]);

  return {
    doctor,
    statistics: {
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
    },
  };
};

// ==================== GET DOCTOR APPOINTMENTS ====================

export const getDoctorAppointments = async (
  userId,
  { search, status }
) => {
  const doctor = await getDoctorProfile(userId);

  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: doctor.id,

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
            patient: {
              email: {
                contains: search,
                mode: "insensitive",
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

// ==================== GET DOCTOR APPOINTMENT DETAILS ====================

export const getDoctorAppointmentById = async (
  userId,
  appointmentId
) => {
  const doctor = await getDoctorProfile(userId);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      doctorId: doctor.id,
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

      prescription: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!appointment) {
    const error = new Error(
      "Appointment not found or you do not have access to it."
    );

    error.statusCode = 404;
    throw error;
  }

  return appointment;
};

// ==================== UPDATE DOCTOR APPOINTMENT STATUS ====================

export const updateDoctorAppointmentStatus = async (
  userId,
  appointmentId,
  status
) => {
  const doctor = await getDoctorProfile(userId);

  const allowedStatuses = [
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
  ];

  if (!allowedStatuses.includes(status)) {
    const error = new Error("Invalid appointment status.");
    error.statusCode = 400;
    throw error;
  }

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      doctorId: doctor.id,
    },
  });

  if (!appointment) {
    const error = new Error(
      "Appointment not found or you do not have access to it."
    );

    error.statusCode = 404;
    throw error;
  }

  const validTransitions = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
  };

  if (!validTransitions[appointment.status].includes(status)) {
    const error = new Error(
      `Cannot change appointment status from ${appointment.status} to ${status}.`
    );

    error.statusCode = 400;
    throw error;
  }

  return prisma.appointment.update({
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
    },
  });
};