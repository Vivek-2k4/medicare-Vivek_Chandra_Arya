import { prisma } from "../config/prisma.js";

// ==================== GET ALL MEDICINES ====================

export const getAllMedicines = async ({
  search,
  category,
  stockStatus,
  includeInactive = false,
}) => {
  const medicines = await prisma.medicine.findMany({
    where: {
      ...(includeInactive ? {} : { isActive: true }),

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
            sku: {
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
        ],
      }),

      ...(stockStatus === "LOW" && {
        stock: {
          gt: 0,
          lte: 10,
        },
      }),

      ...(stockStatus === "OUT" && {
        stock: 0,
      }),

      ...(stockStatus === "AVAILABLE" && {
        stock: {
          gt: 10,
        },
      }),
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return medicines;
};

// ==================== GET MEDICINE BY ID ====================

export const getMedicineById = async (medicineId) => {
  const medicine = await prisma.medicine.findUnique({
    where: {
      id: medicineId,
    },
    include: {
      _count: {
        select: {
          orderItems: true,
        },
      },
    },
  });

  if (!medicine) {
    const error = new Error("Medicine not found.");
    error.statusCode = 404;
    throw error;
  }

  return medicine;
};

// ==================== CREATE MEDICINE ====================

export const createMedicine = async (data) => {
  const existingMedicine = await prisma.medicine.findUnique({
    where: {
      sku: data.sku,
    },
  });

  if (existingMedicine) {
    const error = new Error(
      "A medicine with this SKU already exists."
    );

    error.statusCode = 409;
    throw error;
  }

  try {
    const medicine = await prisma.medicine.create({
      data: {
        sku: data.sku,
        name: data.name,
        manufacturer: data.manufacturer || null,
        description: data.description || null,
        price: data.price,
        stock: data.stock,
        category: data.category || null,
        expiryDate: data.expiryDate
          ? new Date(`${data.expiryDate}T00:00:00.000Z`)
          : null,
      },
    });

    return medicine;
  } catch (error) {
    if (error.code === "P2002") {
      const conflictError = new Error(
        "A medicine with this SKU already exists."
      );

      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};

// ==================== UPDATE MEDICINE ====================

export const updateMedicine = async (medicineId, data) => {
  const existingMedicine = await prisma.medicine.findUnique({
    where: {
      id: medicineId,
    },
  });

  if (!existingMedicine) {
    const error = new Error("Medicine not found.");
    error.statusCode = 404;
    throw error;
  }

  try {
    const medicine = await prisma.medicine.update({
      where: {
        id: medicineId,
      },
      data: {
        ...(data.sku !== undefined && { sku: data.sku }),
        ...(data.name !== undefined && { name: data.name }),
        ...(data.manufacturer !== undefined && {
          manufacturer: data.manufacturer || null,
        }),
        ...(data.description !== undefined && {
          description: data.description || null,
        }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.stock !== undefined && { stock: data.stock }),
        ...(data.category !== undefined && {
          category: data.category || null,
        }),
        ...(data.expiryDate !== undefined && {
          expiryDate: data.expiryDate
            ? new Date(`${data.expiryDate}T00:00:00.000Z`)
            : null,
        }),
      },
    });

    return medicine;
  } catch (error) {
    if (error.code === "P2002") {
      const conflictError = new Error(
        "Another medicine already uses this SKU."
      );

      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};

// ==================== ACTIVATE / DEACTIVATE MEDICINE ====================

export const toggleMedicineStatus = async (medicineId) => {
  const existingMedicine = await prisma.medicine.findUnique({
    where: {
      id: medicineId,
    },
  });

  if (!existingMedicine) {
    const error = new Error("Medicine not found.");
    error.statusCode = 404;
    throw error;
  }

  const medicine = await prisma.medicine.update({
    where: {
      id: medicineId,
    },
    data: {
      isActive: !existingMedicine.isActive,
    },
  });

  return medicine;
};

// ==================== GET MEDICINE CATEGORIES ====================

export const getMedicineCategories = async () => {
  const categories = await prisma.medicine.findMany({
    where: {
      isActive: true,
      category: {
        not: null,
      },
    },
    select: {
      category: true,
    },
    distinct: ["category"],
    orderBy: {
      category: "asc",
    },
  });

  return categories
    .map((item) => item.category)
    .filter(Boolean);
};