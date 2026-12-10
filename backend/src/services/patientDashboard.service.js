import { prisma } from "../config/prisma.js";

// ==================== GET PATIENT DASHBOARD ====================

export const getPatientDashboard = async (userId) => {
  const patient = await prisma.user.findFirst({
    where: {
      id: userId,
      role: "PATIENT",
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      _count: {
        select: {
          appointments: true,
          orders: true,
          labBookings: true,
        },
      },
    },
  });

  if (!patient) {
    const error = new Error("Patient profile not found.");
    error.statusCode = 404;
    throw error;
  }

  const [pending, confirmed, completed, cancelled] =
    await Promise.all([
      prisma.appointment.count({
        where: { patientId: userId, status: "PENDING" },
      }),
      prisma.appointment.count({
        where: { patientId: userId, status: "CONFIRMED" },
      }),
      prisma.appointment.count({
        where: { patientId: userId, status: "COMPLETED" },
      }),
      prisma.appointment.count({
        where: { patientId: userId, status: "CANCELLED" },
      }),
    ]);

  return {
    patient,
    statistics: {
      totalAppointments: patient._count.appointments,
      pendingAppointments: pending,
      confirmedAppointments: confirmed,
      completedAppointments: completed,
      cancelledAppointments: cancelled,
      totalOrders: patient._count.orders,
      totalLabBookings: patient._count.labBookings,
    },
  };
};

// ==================== GET PATIENT PROFILE ====================

export const getPatientProfile = async (userId) => {
  const patient = await prisma.user.findFirst({
    where: {
      id: userId,
      role: "PATIENT",
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  });

  if (!patient) {
    const error = new Error("Patient profile not found.");
    error.statusCode = 404;
    throw error;
  }

  return patient;
};

// ==================== GET PATIENT APPOINTMENTS ====================

export const getPatientAppointments = async (userId, { status }) => {
  const validStatuses = [
    "PENDING",
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
  ];

  if (status && !validStatuses.includes(status)) {
    const error = new Error("Invalid appointment status.");
    error.statusCode = 400;
    throw error;
  }

  return prisma.appointment.findMany({
    where: {
      patientId: userId,
      ...(status && { status }),
    },
    include: {
      doctor: {
        select: {
          id: true,
          specialization: true,
          qualification: true,
          consultationFee: true,
          user: {
            select: {
              name: true,
              email: true,
              phone: true,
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
};

// ==================== BOOK APPOINTMENT ====================

export const bookPatientAppointment = async (
  userId,
  { doctorId, appointmentDate, reason }
) => {
  if (!doctorId || !appointmentDate) {
    const error = new Error("Doctor and appointment date are required.");
    error.statusCode = 400;
    throw error;
  }

  const date = new Date(appointmentDate);

  if (Number.isNaN(date.getTime())) {
    const error = new Error("Invalid appointment date.");
    error.statusCode = 400;
    throw error;
  }

  if (date <= new Date()) {
    const error = new Error("Appointment must be scheduled in the future.");
    error.statusCode = 400;
    throw error;
  }

  const doctor = await prisma.doctor.findFirst({
    where: {
      id: doctorId,
      available: true,
      user: {
        isActive: true,
      },
    },
  });

  if (!doctor) {
    const error = new Error("Doctor is unavailable or does not exist.");
    error.statusCode = 404;
    throw error;
  }

  try {
    return await prisma.appointment.create({
      data: {
        patientId: userId,
        doctorId,
        appointmentDate: date,
        reason: reason?.trim() || null,
      },
      include: {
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
    });
  } catch (error) {
    if (error.code === "P2002") {
      const conflict = new Error(
        "This appointment slot is already booked. Please select another date or time."
      );
      conflict.statusCode = 409;
      throw conflict;
    }

    throw error;
  }
};

// ==================== CANCEL PATIENT APPOINTMENT ====================

export const cancelPatientAppointment = async (
  userId,
  appointmentId
) => {
  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      patientId: userId,
    },
  });

  if (!appointment) {
    const error = new Error("Appointment not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!["PENDING", "CONFIRMED"].includes(appointment.status)) {
    const error = new Error(
      "Only pending or confirmed appointments can be cancelled."
    );
    error.statusCode = 400;
    throw error;
  }

  return prisma.appointment.update({
    where: {
      id: appointmentId,
    },
    data: {
      status: "CANCELLED",
    },
  });
};

// ==================== GET PATIENT PRESCRIPTIONS ====================

export const getPatientPrescriptions = async (userId) => {
  return prisma.prescription.findMany({
    where: {
      patientId: userId,
    },
    include: {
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
      appointment: {
        select: {
          appointmentDate: true,
          status: true,
        },
      },
      items: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// ==================== GET AVAILABLE MEDICINES ====================

export const getAvailableMedicines = async ({ search, category } = {}) => {
  return prisma.medicine.findMany({
    where: {
      isActive: true,
      AND: [
        {
          OR: [
            { expiryDate: null },
            { expiryDate: { gt: new Date() } },
          ],
        },
      ],
      ...(category && {
        category: {
          equals: category,
          mode: "insensitive",
        },
      }),
      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            manufacturer: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            category: {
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
      sku: true,
      manufacturer: true,
      description: true,
      price: true,
      stock: true,
      category: true,
      expiryDate: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// ==================== PLACE MEDICINE ORDER ====================

export const placePatientOrder = async (
  userId,
  { items, shippingAddress }
) => {
  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error("Please add at least one medicine.");
    error.statusCode = 400;
    throw error;
  }

  if (!shippingAddress?.trim()) {
    const error = new Error("Shipping address is required.");
    error.statusCode = 400;
    throw error;
  }

  // Validate and combine duplicate medicine entries.
  const quantities = new Map();

  for (const item of items) {
    if (
      !item.medicineId ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      const error = new Error("Invalid medicine or quantity.");
      error.statusCode = 400;
      throw error;
    }

    quantities.set(
      item.medicineId,
      (quantities.get(item.medicineId) || 0) + item.quantity
    );
  }

  return prisma.$transaction(async (tx) => {
    const orderItems = [];
    let totalAmount = 0;

    for (const [medicineId, quantity] of quantities) {
      const medicine = await tx.medicine.findFirst({
        where: {
          id: medicineId,
          isActive: true,
          OR: [
            { expiryDate: null },
            { expiryDate: { gt: new Date() } },
          ],
        },
      });

      if (!medicine) {
        const error = new Error(
          "One or more medicines are unavailable or expired."
        );
        error.statusCode = 400;
        throw error;
      }

      if (medicine.stock < quantity) {
        const error = new Error(
          `Insufficient stock for ${medicine.name}. Available: ${medicine.stock}.`
        );
        error.statusCode = 400;
        throw error;
      }

      // Atomic stock deduction prevents overselling.
      const stockUpdate = await tx.medicine.updateMany({
        where: {
          id: medicineId,
          isActive: true,
          stock: {
            gte: quantity,
          },
        },
        data: {
          stock: {
            decrement: quantity,
          },
        },
      });

      if (stockUpdate.count !== 1) {
        const error = new Error(
          `Stock changed while ordering ${medicine.name}. Please try again.`
        );
        error.statusCode = 409;
        throw error;
      }

      const unitPrice = Number(medicine.price);

      totalAmount += unitPrice * quantity;

      orderItems.push({
        medicineId,
        quantity,
        unitPrice,
      });
    }

    return tx.order.create({
      data: {
        userId,
        totalAmount,
        shippingAddress: shippingAddress.trim(),
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            medicine: {
              select: {
                id: true,
                name: true,
                sku: true,
              },
            },
          },
        },
      },
    });
  });
};

// ==================== GET PATIENT ORDERS ====================

export const getPatientOrders = async (userId) => {
  return prisma.order.findMany({
    where: {
      userId,
    },
    include: {
      items: {
        include: {
          medicine: {
            select: {
              id: true,
              name: true,
              sku: true,
              manufacturer: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};