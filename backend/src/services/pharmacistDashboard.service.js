import { prisma } from "../config/prisma.js";

// ==================== GET ALL PATIENT ORDERS ====================

export const getAllPatientOrders = async () => {
  return prisma.order.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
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

// ==================== UPDATE ORDER STATUS ====================

// ==================== UPDATE ORDER STATUS ====================

export const updatePatientOrderStatus = async (orderId, status) => {
  const allowedTransitions = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
  };

  return prisma.$transaction(async (tx) => {
    // Fetch order and its items
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      const error = new Error("Order not found.");
      error.statusCode = 404;
      throw error;
    }

    // Validate status transition
    if (!allowedTransitions[order.status]?.includes(status)) {
      const error = new Error(
        `Cannot change order status from ${order.status} to ${status}.`
      );
      error.statusCode = 400;
      throw error;
    }

    // Update only if the order still has its original status.
    // This prevents duplicate cancellation and stock restoration.
    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        status: order.status,
      },
      data: {
        status,
      },
    });

    if (updated.count !== 1) {
      const error = new Error(
        "Order status changed. Please refresh and try again."
      );
      error.statusCode = 409;
      throw error;
    }

    // Restore medicine stock when an order is cancelled
    if (status === "CANCELLED") {
      for (const item of order.items) {
        await tx.medicine.update({
          where: {
            id: item.medicineId,
          },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    }

    // Return updated order details
    return tx.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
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