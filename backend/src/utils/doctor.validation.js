import { z } from "zod";

// ==================== CREATE DOCTOR VALIDATION ====================

export const createDoctorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Doctor name must contain at least 2 characters.")
    .max(100, "Doctor name cannot exceed 100 characters."),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters.")
    .max(72, "Password cannot exceed 72 characters."),

  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, "Phone number must contain exactly 10 digits.")
    .optional()
    .or(z.literal("")),

  specialization: z
    .string()
    .trim()
    .min(2, "Specialization is required.")
    .max(100, "Specialization cannot exceed 100 characters."),

  qualification: z
    .string()
    .trim()
    .min(2, "Qualification is required.")
    .max(150, "Qualification cannot exceed 150 characters."),

  experience: z
    .number()
    .int("Experience must be a whole number.")
    .min(0, "Experience cannot be negative.")
    .max(60, "Experience cannot exceed 60 years."),

  consultationFee: z
    .number()
    .positive("Consultation fee must be greater than zero.")
    .max(100000, "Consultation fee is too high."),

  bio: z
    .string()
    .trim()
    .max(1000, "Bio cannot exceed 1000 characters.")
    .optional()
    .or(z.literal("")),
});