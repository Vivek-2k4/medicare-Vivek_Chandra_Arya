import { z } from "zod";

// ==================== CREATE MEDICINE VALIDATION ====================

export const createMedicineSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, "SKU must contain at least 2 characters.")
    .max(50, "SKU cannot exceed 50 characters.")
    .transform((value) => value.toUpperCase()),

  name: z
    .string()
    .trim()
    .min(2, "Medicine name must contain at least 2 characters.")
    .max(150, "Medicine name cannot exceed 150 characters."),

  manufacturer: z
    .string()
    .trim()
    .max(150, "Manufacturer name cannot exceed 150 characters.")
    .optional()
    .or(z.literal("")),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters.")
    .optional()
    .or(z.literal("")),

  price: z
    .number()
    .positive("Price must be greater than zero.")
    .max(1000000, "Price is too high."),

  stock: z
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(1000000, "Stock is too high."),

  category: z
    .string()
    .trim()
    .max(100, "Category cannot exceed 100 characters.")
    .optional()
    .or(z.literal("")),

  expiryDate: z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      "Expiry date must be in YYYY-MM-DD format."
    )
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Please enter a valid expiry date.")
    .optional()
    .nullable(),
});

// ==================== UPDATE MEDICINE VALIDATION ====================

export const updateMedicineSchema = createMedicineSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for updating a medicine."
  );