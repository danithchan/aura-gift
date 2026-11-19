import { z } from "zod";

// ==========================================
// REGISTER
// ==========================================

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name is too long."),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email address.")
    .max(255, "Email is too long."),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100, "Password is too long."),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long.")
    .optional()
    .or(z.literal("")),

  address: z
    .string()
    .trim()
    .max(500, "Address is too long.")
    .optional()
    .or(z.literal("")),
});

// ==========================================
// LOGIN
// ==========================================

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address."),

  password: z
    .string()
    .min(1, "Password is required.")
    .max(100, "Password is too long."),
});
